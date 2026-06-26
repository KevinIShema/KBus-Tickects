// import {
//   BadRequestException,
//   Injectable
// } from "@nestjs/common";

// import {
//   VerificationPurpose
// } from "@prisma/client";

// import { PrismaService } from "../prisma/prisma.service";

// @Injectable()
// export class VerificationService {
//   constructor(
//     private readonly prisma: PrismaService
//   ) {}

//   async sendOtp(
//     phoneNumber: string,
//     purpose: VerificationPurpose
//   ) 
//   {
//     const code = Math.floor(
//       100000 + Math.random() * 900000
//     ).toString();

//     const expiresAt = new Date(
//       Date.now() + 3 * 60 * 1000
//     );

//   const recent =
//     await this.prisma.verificationCode.findFirst({
//         where: {
//         phoneNumber,
//         purpose
//         },
//         orderBy: {
//         createdAt: "desc"
//         }
//     });

//     if (
//     recent &&
//     Date.now() - recent.createdAt.getTime()
//         < 60 * 1000
//     ) {
//     throw new BadRequestException(
//         "Please wait before requesting another OTP"
//     );
//     }
        

//     await this.prisma.verificationCode.create({
//       data: {
//         phoneNumber,
//         code,
//         purpose,
//         expiresAt
//       }
//     });

//     console.log(
//       `[OTP ${purpose}] ${phoneNumber}: ${code}`
//     );

//     return {
//       success: true,
//       message: "OTP sent successfully"
//     };
//   }

//   async verifyOtp(
//     phoneNumber: string,
//     code: string,
//     purpose: VerificationPurpose
//   ) {
//     const verification =
//       await this.prisma.verificationCode.findFirst({
//         where: {
//           phoneNumber,
//           code,
//           purpose,
//           used: false
//         },
//         orderBy: {
//           createdAt: "desc"
//         }
//       });

//     if (!verification) {
//       throw new BadRequestException(
//         "Invalid OTP"
//       );
//     }

//     if (
//       verification.expiresAt.getTime() <
//       Date.now()
//     ) {
//       throw new BadRequestException(
//         "OTP expired"
//       );
//     }

//     await this.prisma.verificationCode.update({
//       where: {
//         id: verification.id
//       },
//       data: {
//         used: true
//       }
//     });

//     return {
//       success: true,
//       verified: true
//     };
//   }
// }




import {
  BadRequestException,
  Injectable,
  InternalServerErrorException
} from "@nestjs/common";

import {
  VerificationPurpose
} from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";

const AfricasTalking = require("africastalking");

@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService
  ) {}

  private normalizeLocalRwandaPhone(
    phoneNumber: string
  ) {
    const cleaned = phoneNumber.replace(/[^\d+]/g, "");

    if (/^07\d{8}$/.test(cleaned)) {
      return cleaned;
    }

    if (/^2507\d{8}$/.test(cleaned)) {
      return `0${cleaned.slice(3)}`;
    }

    if (/^\+2507\d{8}$/.test(cleaned)) {
      return `0${cleaned.slice(4)}`;
    }

    throw new BadRequestException(
      "Phone number must be a valid Rwanda mobile number."
    );
  }

  private toAfricaTalkingPhone(
    localPhoneNumber: string
  ) {
    return `+250${localPhoneNumber.slice(1)}`;
  }

  private async sendSmsOtp(
    phoneNumber: string,
    code: string,
    purpose: VerificationPurpose
  ) {
    const smsEnabled =
      process.env.AFRICASTALKING_SMS_ENABLED === "true";

    const message =
      purpose === VerificationPurpose.REGISTER
        ? `Your KBUS registration OTP is ${code}. It expires in 3 minutes.`
        : `Your KBUS password reset OTP is ${code}. It expires in 3 minutes.`;

    if (!smsEnabled) {
      console.log(
        `[DEV OTP ${purpose}] ${phoneNumber}: ${code}`
      );

      return;
    }

    const apiKey = process.env.AFRICASTALKING_API_KEY;
    const username = process.env.AFRICASTALKING_USERNAME;
    const senderId = process.env.AFRICASTALKING_SENDER_ID;

    if (!apiKey || !username) {
      throw new InternalServerErrorException(
        "SMS service is not configured."
      );
    }

    try {
      const africasTalking = AfricasTalking({
        apiKey,
        username
      });

      const sms = africasTalking.SMS;

      const options: any = {
        to: [this.toAfricaTalkingPhone(phoneNumber)],
        message
      };

      if (senderId) {
        options.senderId = senderId;
      }

      await sms.send(options);
    } catch (error) {
      console.error(
        "Africa's Talking SMS error:",
        error
      );

      throw new InternalServerErrorException(
        "Failed to send OTP. Please try again."
      );
    }
  }

  async sendOtp(
    phoneNumber: string,
    purpose: VerificationPurpose
  ) {
    const normalizedPhoneNumber =
      this.normalizeLocalRwandaPhone(phoneNumber);

    if (purpose === VerificationPurpose.REGISTER) {
      const existingUser =
        await this.prisma.user.findFirst({
          where: {
            phoneNumber: normalizedPhoneNumber
          }
        });

      if (existingUser) {
        throw new BadRequestException(
          "Phone number is already registered."
        );
      }
    }

    const recent =
      await this.prisma.verificationCode.findFirst({
        where: {
          phoneNumber: normalizedPhoneNumber,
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

    const code = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const expiresAt = new Date(
      Date.now() + 3 * 60 * 1000
    );

    await this.prisma.verificationCode.create({
      data: {
        phoneNumber: normalizedPhoneNumber,
        code,
        purpose,
        expiresAt
      }
    });

    await this.sendSmsOtp(
      normalizedPhoneNumber,
      code,
      purpose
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
    const normalizedPhoneNumber =
      this.normalizeLocalRwandaPhone(phoneNumber);

    const verification =
      await this.prisma.verificationCode.findFirst({
        where: {
          phoneNumber: normalizedPhoneNumber,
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