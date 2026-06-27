import { Injectable } from "@nestjs/common";
import { Mailer } from "../../utils/mailer";
import { LoggerUtil } from "../../utils/logger";

@Injectable()
export class EmailService {
  async sendPasswordResetEmail(email: string, resetLink: string) {
    try {
      await Mailer.sendMail({
        to: email,
        subject: "K-BUS Password Reset",
        html: `
            <h2>K-BUS Password Reset</h2>
            <p>You requested a password reset.</p>
            <p><a href="${resetLink}">Reset Password</a></p>
            <p>If you did not request this, ignore this email.</p>
        `
      });
    } catch (err) {
      LoggerUtil.error("EmailService sendPasswordResetEmail error:", err instanceof Error ? err.stack : String(err));
      throw err;
    }
  }
}