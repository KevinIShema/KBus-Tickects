import {
  Injectable,
  InternalServerErrorException
} from "@nestjs/common";
import { Mailer } from "../../utils/mailer";
import { LoggerUtil } from "../../utils/logger";

@Injectable()
export class EmailPasswordResetService {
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
    const safeFullName = this.escapeHtml(fullName);
    const safeResetLink = this.escapeHtml(resetLink);

    try {
      await Mailer.sendMail({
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

      LoggerUtil.info(`Password reset email sent via Mailer to: ${email}`);
    } catch (error) {
      LoggerUtil.error("Mailer password reset email failed", error instanceof Error ? error.stack : String(error));

      throw new InternalServerErrorException(
        "Could not send password reset email."
      );
    }
  }
}