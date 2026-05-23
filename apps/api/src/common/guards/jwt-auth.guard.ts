import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../modules/prisma/prisma.service";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization as string | undefined;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing access token");
    }

    const token = authHeader.replace("Bearer ", "").trim();

    if (!token) {
      throw new UnauthorizedException("Missing access token");
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret"
      });

      const user = await this.prisma.user.findUnique({
        where: {
          id: payload.sub
        },
        select: {
          id: true,
          email: true,
          phoneNumber: true,
          role: true,
          operatorId: true,
          isActive: true,
          mustChangePassword: true,
        }
      });

      if (!user) {
        throw new UnauthorizedException("User account not found");
      }

      if (!user.isActive) {
        throw new UnauthorizedException("User account is disabled");
      }
      let activeOperatorId = user.operatorId;

      if (user.role === "OPERATOR_ADMIN" || user.role === "DRIVER") {
        const activeMembership = await this.prisma.operatorStaff.findFirst({
          where: {
            userId: user.id,
            role: user.role,
            isActive: true,
            operator: {
              status: "APPROVED"
            }
          },
          orderBy: {
            createdAt: "desc"
          }
        });

        if (!activeMembership) {
          throw new UnauthorizedException(
            "User has no active approved operator membership"
          );
        }

        activeOperatorId = activeMembership.operatorId;
      }
      request.user = {
        sub: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        operatorId: activeOperatorId,
        mustChangePassword: user.mustChangePassword
      };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException("Invalid or expired access token");
    }
  }
}
