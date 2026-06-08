

import {
  BadRequestException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly audit: AuditService
  ) {}

  async register(dto: RegisterDto) {
    const existingPhone = await this.prisma.user.findUnique({
      where: { phoneNumber: dto.phoneNumber }
    });

    if (existingPhone) {
      throw new BadRequestException("Phone number already registered");
    }

    if (dto.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: dto.email }
      });

      if (existingEmail) {
        throw new BadRequestException("Email already registered");
      }
    }

    if (
      (dto.role === "OPERATOR_ADMIN" ||
        dto.role === "DRIVER" ||
        dto.role === "TRIP_STAFF") &&
      !dto.operatorId
    ) {
      throw new BadRequestException("operatorId is required for operator staff");
    }

    if (dto.operatorId) {
      const operator = await this.prisma.operator.findUnique({
        where: { id: dto.operatorId }
      });

      if (!operator) {
        throw new BadRequestException("Operator not found");
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        passwordHash,
        role: dto.role,
        operatorId: dto.operatorId,
        isActive: true,
        mustChangePassword: false
      }
    });

    if (
      dto.operatorId &&
      (dto.role === "OPERATOR_ADMIN" ||
        dto.role === "DRIVER" ||
        dto.role === "TRIP_STAFF")
    ) {
      await this.prisma.operatorStaff.upsert({
        where: {
          userId_operatorId_role: {
            userId: user.id,
            operatorId: dto.operatorId,
            role: dto.role
          }
        },
        update: { isActive: true },
        create: {
          userId: user.id,
          operatorId: dto.operatorId,
          role: dto.role,
          isActive: true
        }
      });
    }

    // AUDIT LOG
    await this.audit.log({
      actorUserId: user.id,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      metadata: {
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        role: dto.role,
        operatorId: dto.operatorId
      }
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = dto.email
      ? await this.prisma.user.findUnique({ where: { email: dto.email } })
      : await this.prisma.user.findUnique({
          where: { phoneNumber: dto.phoneNumber }
        });

    if (!user) {
      throw new UnauthorizedException("Invalid login credentials");
    }

    if (!user.isActive) {
      throw new UnauthorizedException("User account is disabled");
    }

    if (!user.passwordHash) {
      throw new UnauthorizedException(
        "This account does not have a password set. Please use your invitation link or reset your password."
      );
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      throw new UnauthorizedException("Invalid login credentials");
    }

    // AUDIT LOG
    await this.audit.log({
      actorUserId: user.id,
      action: "USER_LOGGED_IN",
      entityType: "User",
      entityId: user.id,
      metadata: {
        loginMethod: dto.email ? "email" : "phone",
        role: user.role,
        operatorId: user.operatorId
      }
    });

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        email: true,
        role: true,
        operatorId: true,
        isActive: true,
        mustChangePassword: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    if (!user.isActive) {
      throw new UnauthorizedException("User account is disabled");
    }

    const membershipInfo = await this.getMembershipInfo(user.id, user.role);

    // AUDIT LOG
    await this.audit.log({
      actorUserId: user.id,
      action: "USER_PROFILE_FETCHED",
      entityType: "User",
      entityId: user.id,
      metadata: {
        role: user.role,
        operatorId: membershipInfo.activeOperatorId ?? user.operatorId
      }
    });

    return {
      ...user,
      operatorId: membershipInfo.activeOperatorId ?? user.operatorId,
      activeMembership: membershipInfo.activeMembership,
      memberships: membershipInfo.memberships
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("User not found");
    }

    if (!user.isActive) {
      throw new UnauthorizedException("User account is disabled");
    }

    const currentPasswordValid = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash
    );

    if (!currentPasswordValid) {
      throw new UnauthorizedException("Current password is incorrect");
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        "New password must be different from current password"
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        mustChangePassword: false
      }
    });

    // AUDIT LOG
    await this.audit.log({
      actorUserId: userId,
      action: "USER_PASSWORD_CHANGED",
      entityType: "User",
      entityId: userId,
      metadata: {}
    });

    return {
      success: true,
      message: "Password changed successfully"
    };
  }

  private async buildAuthResponse(user: {
    id: string;
    fullName: string | null;
    phoneNumber: string;
    email: string | null;
    role: string;
    operatorId: string | null;
    mustChangePassword?: boolean;
  }) {
    const membershipInfo = await this.getMembershipInfo(user.id, user.role);

    const activeOperatorId = membershipInfo.activeOperatorId ?? user.operatorId;

    const payload = {
      sub: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      operatorId: activeOperatorId
    };

    const accessToken = await this.jwtService.signAsync(payload);

    // AUDIT LOG
    await this.audit.log({
      actorUserId: user.id,
      action: "AUTH_TOKEN_ISSUED",
      entityType: "Auth",
      entityId: user.id,
      metadata: {
        role: user.role,
        operatorId: activeOperatorId
      }
    });

    return {
      accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        email: user.email,
        role: user.role,
        operatorId: activeOperatorId,
        activeMembership: membershipInfo.activeMembership,
        mustChangePassword: user.mustChangePassword ?? false,
        memberships: membershipInfo.memberships
      }
    };
  }

  private async getMembershipInfo(userId: string, role: string) {
    if (
      role !== "OPERATOR_ADMIN" &&
      role !== "DRIVER" &&
      role !== "TRIP_STAFF"
    ) {
      return {
        activeOperatorId: null,
        memberships: []
      };
    }

    const memberships = await this.prisma.operatorStaff.findMany({
      where: { userId, role },
      include: {
        operator: {
          select: {
            id: true,
            legalName: true,
            tradingName: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const activeMembership = memberships.find(
      (m) => m.isActive && m.operator.status === "APPROVED"
    );

    // AUDIT LOG
    await this.audit.log({
      actorUserId: userId,
      action: "USER_MEMBERSHIP_LOOKUP",
      entityType: "OperatorStaff",
      entityId: userId,
      metadata: {
        membershipCount: memberships.length,
        activeOperatorId: activeMembership?.operatorId ?? null
      }
    });

    const mappedMemberships = memberships.map((m) => ({
      id: m.id,
      operatorId: m.operatorId,
      role: m.role,
      isActive: m.isActive,
      createdAt: m.createdAt,
      operator: m.operator
    }));

    return {
      activeOperatorId: activeMembership?.operatorId ?? null,
      activeMembership: activeMembership
        ? {
            id: activeMembership.id,
            operatorId: activeMembership.operatorId,
            role: activeMembership.role,
            isActive: activeMembership.isActive,
            createdAt: activeMembership.createdAt,
            operator: activeMembership.operator
          }
        : null,
      memberships: mappedMemberships
    };
  }
}
