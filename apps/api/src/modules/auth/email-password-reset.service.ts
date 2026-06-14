import { Injectable } from "@nestjs/common";
import * as nodemailer from "nodemailer";

@Injectable()
export class EmailPasswordResetService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  async sendResetLink(
    email: string,
    fullName: string,
    resetLink: string
  ) {
    await this.transporter.sendMail({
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

        <p>This link expires in 1 hour.</p>

        <p>K-BUS Team</p>
      `
    });
  }
}