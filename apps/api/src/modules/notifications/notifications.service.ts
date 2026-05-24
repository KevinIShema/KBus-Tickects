import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type CreateNotificationInput = {
  channel: string;
  provider: string;
  recipient: string;
  subject?: string | null;
  message: string;
  status?: string;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateNotificationInput) {
    return this.prisma.notificationLog.create({
      data: {
        channel: input.channel,
        provider: input.provider,
        recipient: input.recipient,
        subject: input.subject ?? null,
        message: input.message,
        status: input.status ?? "PENDING",
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: input.metadata ?? {}
      }
    });
  }

  createMockSms(input: {
    recipient: string;
    message: string;
    entityType?: string;
    entityId?: string;
    metadata?: Prisma.InputJsonValue;
  }) {
    return this.create({
      channel: "SMS",
      provider: "MOCK_SMS",
      recipient: input.recipient,
      message: input.message,
      status: "MOCK_SENT",
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata
    });
  }

  findRecent() {
    return this.prisma.notificationLog.findMany({
      take: 100,
      orderBy: {
        createdAt: "desc"
      }
    });
  }
}
