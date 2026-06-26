import { Injectable, InternalServerErrorException, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";

@Injectable()
export class EmailPasswordResetService {
  private readonly logger = new Logger(EmailPasswordResetService.name);

  private createTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM;

    if (!host || !user || !pass || !from) {
      this.logger.error({
        message: "Missing SMTP environment variables",
        hasHost: Boolean(host),
        hasUser: Boolean(user),
        hasPass: Boolean(pass),
        hasFrom: Boolean(from)
      });

      throw new InternalServerErrorException(
        "Email service is not configured."
      );
    }

    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: {
        user,
        pass
      },
      connectionTimeout: 20000,
      greetingTimeout: 20000,
      socketTimeout: 30000
    });
  }

  async sendResetLink(
    email: string,
    fullName: string,
    resetLink: string
  ) {
    try {
      const transporter = this.createTransporter();

      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "K-BUS Password Reset",
        html: `
          <h2>Hello ${fullName}</h2>

          <p>You requested a password reset.</p>

          <p>
            <a href="${resetLink}">
              Reset Password
            </a>
          </p>

          <p>This link expires in 3 minutes.</p>

          <p>K-BUS Team</p>
        `
      });
    } catch (error) {
      this.logger.error("Password reset email failed", error);

      throw new InternalServerErrorException(
        "Could not send password reset email."
      );
    }
  }
}