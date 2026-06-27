import * as nodemailer from "nodemailer";
import { LoggerUtil } from "./logger";

export class Mailer {
  private static transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST || process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.MAIL_PORT || process.env.SMTP_PORT || 587),
    secure: false, // true for port 465, false for other ports like 587
    auth: {
      user: process.env.MAIL_USER || process.env.SMTP_USER,
      pass: process.env.MAIL_PASSWORD || process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: false // Prevents local certificate verification issues
    }
  });

  /**
   * Sends an email using SMTP transport (configured for Gmail by default).
   * @param options Object containing email options: to, subject, html, from (optional)
   * @returns Nodemailer SentMessageInfo promise
   */
  public static async sendMail(options: {
    to: string;
    subject: string;
    html: string;
    from?: string;
  }): Promise<nodemailer.SentMessageInfo> {
    const from =
      options.from ||
      process.env.MAIL_FROM ||
      process.env.SMTP_FROM ||
      '"K-BUS" <kbus.support@gmail.com>';

    try {
      const info = await this.transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html
      });
      LoggerUtil.info(`Email successfully sent to ${options.to} (subject: "${options.subject}")`);
      return info;
    } catch (error) {
      LoggerUtil.error(`Mailer sendMail error for ${options.to}:`, error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }
}
