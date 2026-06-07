import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { StopType } from "@prisma/client";
import { PrismaService } from "../modules/prisma/prisma.service";
import { ApproveStopRequestDto } from "./dto/approve-stop-request.dto";
import { RejectStopRequestDto } from "./dto/reject-stop-request.dto";
import { MarkStopRequestDuplicateDto } from "./dto/mark-stop-request-duplicate.dto";

type AuthUser = {
  id?: string;
  sub?: string;
  role?: string;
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

function makeShortCode(value: string) {
  return value
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 6);
}

@Injectable()
export class AdminStopRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  private assertPlatformAdmin(user: AuthUser) {
    const userId = user.id || user.sub;

    if (!userId) {
      throw new ForbiddenException("Login required.");
    }

    if (user.role !== "PLATFORM_ADMIN") {
      throw new ForbiddenException("Only platform admins can review stop requests.");
    }

    return {
      userId
    };
  }

  async listAll(user: AuthUser, status?: string) {
    this.assertPlatformAdmin(user);

    return this.prisma.stopRequest.findMany({
      where: status
        ? {
            status: status as any
          }
        : undefined,
      orderBy: {
        createdAt: "desc"
      },
      take: 200,
      include: {
        operator: {
          select: {
            id: true,
            tradingName: true,
            legalName: true,
            tin: true
          }
        },
        createdByUser: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            email: true,
            role: true
          }
        },
        matchedExistingStop: {
          select: {
            id: true,
            canonicalName: true,
            displayName: true,
            shortCode: true,
            province: true,
            district: true,
            type: true,
            aliases: true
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
            type: true,
            aliases: true
          }
        }
      }
    });
  }

  async approve(user: AuthUser, requestId: string, dto: ApproveStopRequestDto) {
    const { userId } = this.assertPlatformAdmin(user);

    const request = await this.prisma.stopRequest.findUnique({
      where: {
        id: requestId
      }
    });

    if (!request) {
      throw new NotFoundException("Stop request not found.");
    }

    if (request.status !== "PENDING") {
      throw new ConflictException("Only pending stop requests can be approved.");
    }

    const canonicalName = cleanText(dto.canonicalName);
    const displayName = cleanText(dto.displayName);
    const province = cleanText(dto.province);
    const district = cleanText(dto.district);
    const adminNote = cleanText(dto.adminNote);
    const shortCode = cleanText(dto.shortCode) || makeShortCode(canonicalName);

    if (!canonicalName || !displayName || !province) {
      throw new BadRequestException("Canonical name, display name and province are required.");
    }

    const existingShortCode = await this.prisma.stop.findUnique({
      where: {
        shortCode
      },
      select: {
        id: true
      }
    });

    if (existingShortCode) {
      throw new ConflictException(
        `Short code ${shortCode} is already used. Choose another short code.`
      );
    }

    const aliases = Array.from(
      new Set(
        [
          request.requestedName,
          request.requestedNormalized || "",
          ...request.requestedAliases,
          canonicalName,
          displayName,
          shortCode,
          ...normalizeAliasList(dto.aliases)
        ]
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      )
    );

    return this.prisma.$transaction(async (tx) => {
      const stop = await tx.stop.create({
        data: {
          canonicalName,
          displayName,
          shortCode,
          province,
          district: district || null,
          type: dto.type || StopType.TOWN,
          latitude: null,
          longitude: null,
          aliases,
          popularityScore: 0,
          isActive: true,
          createdByUserId: userId,
          updatedByUserId: userId
        }
      });

      const updatedRequest = await tx.stopRequest.update({
        where: {
          id: request.id
        },
        data: {
          status: "APPROVED",
          adminCanonicalName: canonicalName,
          adminDisplayName: displayName,
          adminShortCode: shortCode,
          adminProvince: province,
          adminDistrict: district || null,
          adminType: dto.type || StopType.TOWN,
          adminAliases: aliases,
          adminNote: adminNote || null,
          approvedStopId: stop.id,
          reviewedByUserId: userId,
          reviewedAt: new Date()
        },
        include: {
          approvedStop: true
        }
      });

      return {
        message: "Stop request approved and new stop created.",
        stop,
        request: updatedRequest
      };
    });
  }

  async reject(user: AuthUser, requestId: string, dto: RejectStopRequestDto) {
    const { userId } = this.assertPlatformAdmin(user);

    const request = await this.prisma.stopRequest.findUnique({
      where: {
        id: requestId
      }
    });

    if (!request) {
      throw new NotFoundException("Stop request not found.");
    }

    if (request.status !== "PENDING") {
      throw new ConflictException("Only pending stop requests can be rejected.");
    }

    const updatedRequest = await this.prisma.stopRequest.update({
      where: {
        id: request.id
      },
      data: {
        status: "REJECTED",
        adminNote: cleanText(dto.adminNote) || null,
        reviewedByUserId: userId,
        reviewedAt: new Date()
      }
    });

    return {
      message: "Stop request rejected.",
      request: updatedRequest
    };
  }

  async markDuplicate(
    user: AuthUser,
    requestId: string,
    dto: MarkStopRequestDuplicateDto
  ) {
    const { userId } = this.assertPlatformAdmin(user);

    const request = await this.prisma.stopRequest.findUnique({
      where: {
        id: requestId
      }
    });

    if (!request) {
      throw new NotFoundException("Stop request not found.");
    }

    if (request.status !== "PENDING") {
      throw new ConflictException("Only pending stop requests can be marked duplicate.");
    }

    const existingStop = await this.prisma.stop.findUnique({
      where: {
        id: dto.existingStopId
      }
    });

    if (!existingStop) {
      throw new NotFoundException("Existing stop not found.");
    }

    const aliases = Array.from(
      new Set(
        [
          ...existingStop.aliases,
          request.requestedName,
          request.requestedNormalized || "",
          ...request.requestedAliases
        ]
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      )
    );

    return this.prisma.$transaction(async (tx) => {
      const updatedStop = await tx.stop.update({
        where: {
          id: existingStop.id
        },
        data: {
          aliases,
          updatedByUserId: userId
        }
      });

      const updatedRequest = await tx.stopRequest.update({
        where: {
          id: request.id
        },
        data: {
          status: "DUPLICATE",
          matchedExistingStopId: existingStop.id,
          adminNote: cleanText(dto.adminNote) || "Marked as duplicate.",
          reviewedByUserId: userId,
          reviewedAt: new Date()
        },
        include: {
          matchedExistingStop: true
        }
      });

      return {
        message: "Stop request marked as duplicate and aliases were updated.",
        stop: updatedStop,
        request: updatedRequest
      };
    });
  }
}