import {
  BadRequestException,
  Injectable
} from "@nestjs/common";

import {
  VerificationPurpose
} from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService
  ) {}

  async sendOtp(
    phoneNumber: string,
    purpose: VerificationPurpose
  ) 
  {
    const code = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const expiresAt = new Date(
      Date.now() + 3 * 60 * 1000
    );

  const recent =
    await this.prisma.verificationCode.findFirst({
        where: {
        phoneNumber,
        purpose
        },
        orderBy: {
        createdAt: "desc"
        }
    });

    if (
    recent &&
    Date.now() - recent.createdAt.getTime()
        < 60 * 1000
    ) {
    throw new BadRequestException(
        "Please wait before requesting another OTP"
    );
    }
        

    await this.prisma.verificationCode.create({
      data: {
        phoneNumber,
        code,
        purpose,
        expiresAt
      }
    });

    console.log(
      `[OTP ${purpose}] ${phoneNumber}: ${code}`
    );

    return {
      success: true,
      message: "OTP sent successfully"
    };
  }

  async verifyOtp(
    phoneNumber: string,
    code: string,
    purpose: VerificationPurpose
  ) {
    const verification =
      await this.prisma.verificationCode.findFirst({
        where: {
          phoneNumber,
          code,
          purpose,
          used: false
        },
        orderBy: {
          createdAt: "desc"
        }
      });

    if (!verification) {
      throw new BadRequestException(
        "Invalid OTP"
      );
    }

    if (
      verification.expiresAt.getTime() <
      Date.now()
    ) {
      throw new BadRequestException(
        "OTP expired"
      );
    }

    await this.prisma.verificationCode.update({
      where: {
        id: verification.id
      },
      data: {
        used: true
      }
    });

    return {
      success: true,
      verified: true
    };
  }
}