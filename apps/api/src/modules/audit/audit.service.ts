import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type AuditLogInput = {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: AuditLogInput) {
    const actorSnapshot = await this.getActorSnapshot(input.actorUserId);

    const metadata = this.toJsonValue({
      ...(this.safeObject(input.metadata) ?? {}),
      actor: actorSnapshot
    });

    return this.prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata
      }
    });
  }
  
  findRecent() {
    return this.prisma.auditLog.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 100
    });
  }
  private async getActorSnapshot(actorUserId?: string | null) {
    if (!actorUserId) {
      return {
        id: null,
        name: "System",
        email: null,
        phoneNumber: null,
        role: "SYSTEM",
        operatorId: null,
        operatorName: null
      };
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: actorUserId
      },
      include: {
        operator: true
      }
    });

    if (!user) {
      return {
        id: actorUserId,
        name: "Unknown user",
        email: null,
        phoneNumber: null,
        role: "UNKNOWN",
        operatorId: null,
        operatorName: null
      };
    }

    return {
      id: user.id,
      name: user.fullName || user.email || user.phoneNumber || "Unnamed user",
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      operatorId: user.operatorId,
      operatorName: user.operator?.tradingName || null
    };
  }

  private safeObject(value?: Prisma.InputJsonValue) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return undefined;
    }

    return value as Record<string, unknown>;
  }

  private toJsonValue(value: unknown): Prisma.InputJsonValue {
    return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
  }
}