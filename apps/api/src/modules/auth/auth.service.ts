import {
  BadRequestException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existingPhone = await this.prisma.user.findUnique({
      where: {
        phoneNumber: dto.phoneNumber
      }
    });

    if (existingPhone) {
      throw new BadRequestException("Phone number already registered");
    }

    if (dto.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: {
          email: dto.email
        }
      });

      if (existingEmail) {
        throw new BadRequestException("Email already registered");
      }
    }

    if (dto.role === "OPERATOR_ADMIN" && !dto.operatorId) {
      throw new BadRequestException("operatorId is required for operator admins");
    }

    if (dto.operatorId) {
      const operator = await this.prisma.operator.findUnique({
        where: {
          id: dto.operatorId
        }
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
        operatorId: dto.operatorId
      }
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email
      }
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!user.isActive) {
      throw new UnauthorizedException("User account is disabled");
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      },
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

    return user;
  }
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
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
      throw new BadRequestException("New password must be different from current password");
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.prisma.user.update({
      where: {
        id: userId
      },
      data: {
        passwordHash,
        mustChangePassword: false
      }
    });

    return {
      success: true,
      message: "Password changed successfully"
    };
  }
  private buildAuthResponse(user: {
    id: string;
    fullName: string | null;
    phoneNumber: string;
    email: string | null;
    role: string;
    operatorId: string | null;
    mustChangePassword?: boolean;
    
  }) {
    const payload = {
      sub: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      operatorId: user.operatorId
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret",
      expiresIn: "1h"
    });

    return {
      accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        email: user.email,
        role: user.role,
        operatorId: user.operatorId,
        mustChangePassword: user.mustChangePassword ?? false
      }
    };
  }
}
