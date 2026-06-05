//  THIS IS NOT WORKING BT IT WORKED BEFORE 


// import { Module } from "@nestjs/common";
// import { JwtModule } from "@nestjs/jwt";
// import { PrismaModule } from "../prisma/prisma.module";
// import { AuthController } from "./auth.controller";
// import { AuthService } from "./auth.service";

// @Module({
//   imports: [
//     PrismaModule,
//     JwtModule.register({
//       secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret",
//       signOptions: {
//         expiresIn: "1h"
//       }
//     })
//   ],
//   controllers: [AuthController],
//   providers: [AuthService],
//   exports: [JwtModule]
// })
// export class AuthModule {}



// THIS WORKS BUT IH HAS ALOT 
// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   UnauthorizedException
// } from "@nestjs/common";
// import { JwtService } from "@nestjs/jwt";
// import { PrismaService } from "../../modules/prisma/prisma.service";

// @Injectable()
// export class JwtAuthGuard implements CanActivate {
//   constructor(
//     private readonly jwtService: JwtService,
//     private readonly prisma: PrismaService
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const request = context.switchToHttp().getRequest();
//     const authHeader = request.headers.authorization;

//     if (!authHeader) {
//       throw new UnauthorizedException("Missing authorization header");
//     }

//     const token = authHeader.replace("Bearer ", "");

//     try {
//       const payload = this.jwtService.verify(token);
//       request.user = payload;
//       return true;
//     } catch (err) {
//       throw new UnauthorizedException("Invalid or expired token");
//     }
//   }
// }







import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
