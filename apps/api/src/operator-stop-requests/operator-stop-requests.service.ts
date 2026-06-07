import {
  ConflictException,
  ForbiddenException,
  Injectable
} from "@nestjs/common";
import { PrismaService } from "../modules/prisma/prisma.service";
import { CreateOperatorStopRequestDto } from "./dto/create-operator-stop-request.dto";

type AuthUser = {
  id?: string;
  sub?: string;
  role?: string;
  operatorId?: string | null;
};

function cleanText(value?: string | null) {
  return (value || "").trim();
}

function normalizeAliasList(values?: string[]) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .filter((item) => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

@Injectable()
export class OperatorStopRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  private assertOperatorUser(user: AuthUser) {
    const userId = user.id || user.sub;

    if (!userId) {
      throw new ForbiddenException("Login required.");
    }

    if (!["OPERATOR_ADMIN", "TRIP_STAFF"].includes(user.role || "")) {
      throw new ForbiddenException("Only operator users can request stops.");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("Your account is not linked to an operator.");
    }

    return {
      userId,
      operatorId: user.operatorId
    };
  }

  async listForOperator(user: AuthUser) {
    const { operatorId } = this.assertOperatorUser(user);

    return this.prisma.stopRequest.findMany({
      where: {
        operatorId
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 100,
      include: {
        matchedExistingStop: {
          select: {
            id: true,
            canonicalName: true,
            displayName: true,
            shortCode: true,
            province: true,
            district: true,
            type: true
          }
        },
        approvedStop: {
          select: {
            id: true,
            canonicalName: true,
            displayName: true,
            shortCode: true,
            province: true,
            district: true,
            type: true
          }
        }
      }
    });
  }

  async createForOperator(user: AuthUser, dto: CreateOperatorStopRequestDto) {
    const { userId, operatorId } = this.assertOperatorUser(user);

    const requestedName = cleanText(dto.requestedName);
    const requestedProvince = cleanText(dto.requestedProvince);
    const requestedDistrict = cleanText(dto.requestedDistrict);
    const requestedNote = cleanText(dto.requestedNote);

    const requestedNormalized = requestedName.toLowerCase();

    const possibleExistingStop = await this.prisma.stop.findFirst({
      where: {
        isActive: true,
        OR: [
          {
            canonicalName: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            displayName: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            shortCode: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            aliases: {
              has: requestedNormalized
            }
          }
        ]
      },
      select: {
        id: true,
        canonicalName: true,
        displayName: true,
        shortCode: true,
        province: true,
        district: true,
        type: true
      }
    });

    if (possibleExistingStop) {
      throw new ConflictException({
        message: "This stop already exists.",
        existingStop: possibleExistingStop
      });
    }

    const existingPendingRequest = await this.prisma.stopRequest.findFirst({
      where: {
        operatorId,
        status: "PENDING",
        requestedNormalized
      },
      select: {
        id: true,
        requestedName: true,
        status: true,
        createdAt: true
      }
    });

    if (existingPendingRequest) {
      throw new ConflictException({
        message: "You already have a pending request for this stop.",
        request: existingPendingRequest
      });
    }

    const requestedAliases = Array.from(
      new Set(
        [requestedNormalized, ...normalizeAliasList(dto.requestedAliases)]
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      )
    );

    const request = await this.prisma.stopRequest.create({
      data: {
        requestedName,
        requestedNormalized,
        requestedProvince: requestedProvince || null,
        requestedDistrict: requestedDistrict || null,
        requestedAliases,
        requestedNote: requestedNote || null,
        operatorId,
        createdByUserId: userId,
        status: "PENDING"
      }
    });

    return {
      message: "Stop request submitted for admin review.",
      request
    };
  }
}