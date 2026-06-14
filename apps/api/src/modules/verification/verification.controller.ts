import { Body, Controller, Post } from "@nestjs/common";

import { VerificationPurpose } from "@prisma/client";

import { VerificationService } from "./verification.service";

import { SendOtpDto } from "./dto/send-otp.dto";
import { VerifyOtpDto } from "./dto/verify-otp.dto";

@Controller("verification")
export class VerificationController {
  constructor(
    private readonly verificationService: VerificationService
  ) {}

  @Post("send-register-otp")
  sendRegisterOtp(
    @Body() dto: SendOtpDto
  ) {
    return this.verificationService.sendOtp(
      dto.phoneNumber,
      VerificationPurpose.REGISTER
    );
  }

  @Post("verify-register-otp")
  verifyRegisterOtp(
    @Body() dto: VerifyOtpDto
  ) {
    return this.verificationService.verifyOtp(
      dto.phoneNumber,
      dto.code,
      VerificationPurpose.REGISTER
    );
  }

  @Post("send-reset-otp")
  sendResetOtp(
    @Body() dto: SendOtpDto
  ) {
    return this.verificationService.sendOtp(
      dto.phoneNumber,
      VerificationPurpose.RESET_PASSWORD
    );
  }

  @Post("verify-reset-otp")
  verifyResetOtp(
    @Body() dto: VerifyOtpDto
  ) {
    return this.verificationService.verifyOtp(
      dto.phoneNumber,
      dto.code,
      VerificationPurpose.RESET_PASSWORD
    );
  }
}