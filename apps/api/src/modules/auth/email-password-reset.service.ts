import {
  Injectable,
  InternalServerErrorException,
  Logger
} from "@nestjs/common";
import { Resend } from "resend";

@Injectable()
export class EmailPasswordResetService {
  private readonly logger = new Logger(EmailPasswordResetService.name);

  private getResendClient() {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      this.logger.error("Missing RESEND_API_KEY environment variable.");

      throw new InternalServerErrorException(
        "Email service is not configured."
      );
    }

    return new Resend(apiKey);
  }

  private getFromAddress() {
    return (
      process.env.RESEND_FROM ||
      process.env.EMAIL_FROM ||
      "K-BUS <onboarding@resend.dev>"
    );
  }

  private escapeHtml(value: string) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  async sendResetLink(
    email: string,
    fullName: string,
    resetLink: string
  ) {
    const resend = this.getResendClient();
    const from = this.getFromAddress();

    const safeFullName = this.escapeHtml(fullName);
    const safeResetLink = this.escapeHtml(resetLink);

    const { data, error } = await resend.emails.send({
      from,
      to: email,
      subject: "K-BUS Password Reset",
      html: `
        <h2>Hello ${safeFullName}</h2>

        <p>You requested a password reset for your K-BUS account.</p>

        <p>
          <a href="${safeResetLink}">
            Reset Password
          </a>
        </p>

        <p>This link expires in 3 minutes.</p>

        <p>K-BUS Team</p>
      `
    });

    if (error) {
      this.logger.error("Resend password reset email failed", error);

      throw new InternalServerErrorException(
        "Could not send password reset email."
      );
    }

    this.logger.log(`Password reset email sent with Resend: ${data?.id}`);
  }
}