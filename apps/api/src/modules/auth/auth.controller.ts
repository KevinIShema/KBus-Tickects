import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuthService } from "./auth.service";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
// import { RequestPasswordDto } from "./dto/request-password.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { ResetPasswordEmailDto } from "./dto/reset-password-email.dto";
import { ForgotPasswordEmailDto } from "./dto/forgot-password-email.dto";
import { EmailService } from "../email/email.service";
import {
  ApplyAuthDocs,
  ApplyRegisterDocs,
  ApplyLoginDocs,
  ApplyMeDocs,
  ApplyChangePasswordDocs,
  ApplyResetPasswordDocs,
  ApplyForgotPasswordDocs,
  ApplyForgotPasswordEmailDocs,
  ApplyResetPasswordEmailDocs
} from "../../docs/auth.docs";

@Controller("auth")
@ApplyAuthDocs()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly emailService: EmailService
  ) {}

  @Post("register")
  @ApplyRegisterDocs()
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  @ApplyLoginDocs()
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  @ApplyMeDocs()
  me(@CurrentUser() user: AuthUserPayload) {
    return this.authService.me(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  @ApplyChangePasswordDocs()
  changePassword(
    @Body() dto: ChangePasswordDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.authService.changePassword(user.sub, dto);
  }

  @Post("reset-password")
  @ApplyResetPasswordDocs()
  resetPassword(
    @Body() dto: ResetPasswordDto
  ) {
    return this.authService.resetPassword(dto);
  }

  @Post("forgot-password")
  @ApplyForgotPasswordDocs()
  forgotPassword(
    @Body() dto: ForgotPasswordDto
  ) {
    return this.authService.forgotPassword(dto);
  }

  @Post("forgot-password-email")
  @ApplyForgotPasswordEmailDocs()
  forgotPasswordEmail(
    @Body() dto: ForgotPasswordEmailDto
  ) {
    return this.authService.forgotPasswordEmail(dto);
  }

  @Post("reset-password-email")
  @ApplyResetPasswordEmailDocs()
  resetPasswordEmail(
    @Body() dto: ResetPasswordEmailDto
  ) {
    return this.authService.resetPasswordEmail(dto);
  }

  @Post("test-email")
  async testEmail() {
    await this.emailService.sendPasswordResetEmail(
      "kbus.support@gmail.com",
      `${process.env.ADMIN_APP_URL}/reset-password?token=test-token`
    );

    return {
      success: true
    };
  }
}
