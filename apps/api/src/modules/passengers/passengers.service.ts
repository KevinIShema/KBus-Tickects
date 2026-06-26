import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { LoginPassengerDto } from "./dto/login-passenger.dto";
import { RegisterPassengerDto } from "./dto/register-passenger.dto";
import { UpdatePassengerProfileDto } from "./dto/update-passenger-profile.dto";
import { VerificationPurpose } from "@prisma/client";

@Injectable()
export class PassengersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  private normalizePhone(phoneNumber: string) {
    return phoneNumber.trim();
  }

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private publicUser(user: {
    id: string;
    fullName: string | null;
    phoneNumber: string;
    email: string | null;
    role: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user.id,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  private signPassengerToken(user: {
    id: string;
    phoneNumber: string;
    email: string | null;
    role: string;
  }) {
    return this.jwt.sign({
      sub: user.id,
      phoneNumber: user.phoneNumber,
      email: user.email,
      role: user.role
    });
  }

  async register(dto: RegisterPassengerDto) {
    const phoneNumber = this.normalizePhone(dto.phoneNumber);
    const email = this.normalizeEmail(dto.email);

    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException("Passwords do not match.");
    }

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ phoneNumber }, { email }]
      }
    });

    if (existingUser) {
      throw new BadRequestException(
        "An account with this phone number or email already exists."
      );
    }

    const verifiedOtp =
      await this.prisma.verificationCode.findFirst({
        where: {
          phoneNumber,
          purpose: VerificationPurpose.REGISTER,
          used: true,
          expiresAt: {
            gte: new Date()
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      });

    if (!verifiedOtp) {
      throw new BadRequestException(
        "Phone number has not been verified."
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        phoneNumber,
        email,
        passwordHash,
        role: "PASSENGER",
        isActive: true,
        mustChangePassword: false
      }
    });

    await this.prisma.verificationCode.deleteMany({
      where: {
        phoneNumber,
        purpose: VerificationPurpose.REGISTER
      }
    });

    const accessToken = this.signPassengerToken(user);

    return {
      accessToken,
      user: this.publicUser(user)
    };
  }

  async login(dto: LoginPassengerDto) {
    const identifier = dto.identifier.trim();
    const normalizedIdentifier = identifier.toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: {
        role: "PASSENGER",
        OR: [
          { phoneNumber: identifier },
          { email: normalizedIdentifier }
        ]
      }
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid login credentials.");
    }

    if (!user.isActive) {
      throw new UnauthorizedException("This account is disabled.");
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid login credentials.");
    }

    const accessToken = this.signPassengerToken(user);

    return {
      accessToken,
      user: this.publicUser(user)
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.role !== "PASSENGER") {
      throw new NotFoundException("Passenger account not found.");
    }

    return this.publicUser(user);
  }

  async updateProfile(userId: string, dto: UpdatePassengerProfileDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser || existingUser.role !== "PASSENGER") {
      throw new NotFoundException("Passenger account not found.");
    }

    const data: {
      fullName?: string;
      phoneNumber?: string;
      email?: string;
    } = {};

    if (dto.fullName !== undefined) {
      data.fullName = dto.fullName.trim();
    }

    if (dto.phoneNumber !== undefined) {
      data.phoneNumber = this.normalizePhone(dto.phoneNumber);
    }

    if (dto.email !== undefined) {
      data.email = this.normalizeEmail(dto.email);
    }

    if (data.phoneNumber || data.email) {
      const duplicate = await this.prisma.user.findFirst({
        where: {
          id: { not: userId },
          OR: [
            ...(data.phoneNumber ? [{ phoneNumber: data.phoneNumber }] : []),
            ...(data.email ? [{ email: data.email }] : [])
          ]
        }
      });

      if (duplicate) {
        throw new BadRequestException(
          "Another account already uses this phone number or email."
        );
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data
    });

    return this.publicUser(updatedUser);
  }

  async myTickets(userId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: {
        userId
      },
      orderBy: {
        createdAt: "desc"
      },
      include: {
        ticket: true,
        trip: {
          include: {
            route: true,
            bus: true,
            operator: true
          }
        },
        payment: true
      }
    });

    return bookings.map((booking) => ({
      id: booking.id,
      bookingRef: booking.bookingRef,
      bookingNumber: booking.bookingNumber,
      passengerName: booking.passengerName,
      phoneNumber: booking.phoneNumber,
      email: booking.email,
      passengerCount: booking.passengerCount,
      totalAmountRwf: booking.totalAmountRwf,
      status: booking.status,
      createdAt: booking.createdAt,
      ticket: booking.ticket
        ? {
            id: booking.ticket.id,
            ticketRef: booking.ticket.ticketRef,
            ticketNumber: booking.ticket.ticketNumber,
            qrPayload: booking.ticket.qrPayload,
            status: booking.ticket.status,
            usedAt: booking.ticket.usedAt
          }
        : null,
      trip: {
        id: booking.trip.id,
        departureTime: booking.trip.departureTime,
        bookingClosesAt: booking.trip.bookingClosesAt,
        priceRwf: booking.trip.priceRwf,
        status: booking.trip.status,
        route: booking.trip.route,
        bus: booking.trip.bus,
        operator: booking.trip.operator
      },
      payment: booking.payment
    }));
  }
}