import { Injectable } from "@nestjs/common";
import { MailerService } from "@nestjs-modules/mailer";

@Injectable()
export class EmailService {
  constructor(
    private readonly mailer: MailerService
  ) {}

//   async sendPasswordResetEmail(
//     email: string,
//     resetLink: string
//   ) {
//     await this.mailer.sendMail({
//       to: email,
//       subject: "K-BUS Password Reset",
//       html: `
//         <h2>K-BUS Password Reset</h2>

//         <p>You requested a password reset.</p>

//         <p>
//           <a href="${resetLink}">
//             Reset Password
//           </a>
//         </p>

//         <p>If you did not request this, ignore this email.</p>
//       `
//     });
//   }
// }

    async sendPasswordResetEmail(email: string, resetLink: string) {
      try {
        await this.mailer.sendMail({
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
        console.error("MAILER ERROR:", err);
        throw err;
      }
    }
}