import { Module, forwardRef } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { PrismaModule } from "../prisma/prisma.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./jwt.strategy";
import { AuditModule } from "../audit/audit.module";
import {EmailPasswordResetService} from "./email-password-reset.service";
import {EmailModule} from "../email/email.module"


@Module({
  imports: [
    PrismaModule,
    AuditModule,
    EmailModule,
    forwardRef(() => AuditModule),
    PassportModule.register({
      defaultStrategy: "jwt"
    }),
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret",
      signOptions: {
        expiresIn: "730d"
      }
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy,EmailPasswordResetService],
  exports: [AuthService, JwtModule, PassportModule]
  
})


export class AuthModule {}