import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { normalizeLocationName } from "../../common/text/normalize-location";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRouteDto } from "./dto/create-route.dto";
import { UpdateRouteDto } from "./dto/update-route.dto";
import { assertOperatorApproved } from "../../common/business-rules/assert-operator-approved";
import { AuditService } from "../audit/audit.service";
import { TripStatus } from "@prisma/client";


@Injectable()
export class RoutesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateRouteDto, user: AuthUserPayload) {
    assertOperatorAccess(user, dto.operatorId);

    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }
    assertOperatorApproved(operator);

    // -----------------------------
    // REQUIRED VALIDATION (your instructions)
    // -----------------------------
    const origin = dto.origin.trim();
    const destination = dto.destination.trim();
    const boardingPoint = dto.boardingPoint.trim();
    const dropoffPoint = dto.dropoffPoint.trim();

    if (!origin || !destination) {
      throw new BadRequestException("Origin and destination are required.");
    }

    if (normalizeLocationName(origin) === normalizeLocationName(destination)) {
      throw new BadRequestException("Origin and destination cannot be the same.");
    }

    if (!boardingPoint) {
      throw new BadRequestException("Boarding point is required.");
    }

    if (!dropoffPoint) {
      throw new BadRequestException("Drop-off point is required.");
    }

    // -----------------------------
    // CREATE ROUTE WITH NORMALIZED FIELDS
    // -----------------------------
    const route = await this.prisma.route.create({
      data: {
        operatorId: dto.operatorId,
        createdByUserId: user.sub,
        origin,
        originNormalized: normalizeLocationName(origin),
        destination,
        destinationNormalized: normalizeLocationName(destination),
        boardingPoint,
        boardingPointNormalized: normalizeLocationName(boardingPoint),
        dropoffPoint,
        estimatedMinutes: dto.estimatedMinutes,
        basePriceRwf: dto.basePriceRwf,
        isActive: true
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "ROUTE_CREATED",
      entityType: "Route",
      entityId: route.id,
      metadata: {
        operatorId: route.operatorId,
        origin: route.origin,
        destination: route.destination,
        boardingPoint: route.boardingPoint,
        dropoffPoint: route.dropoffPoint,
        basePriceRwf: route.basePriceRwf
      }
    });

    return route;
  }

  findAll(user: AuthUserPayload) {
    return this.prisma.route.findMany({
      where:
        user.role === "OPERATOR_ADMIN"
          ? {
              operatorId: user.operatorId ?? "__NO_OPERATOR__"
            }
          : user.role === "TRIP_STAFF"
            ? {
                operatorId: user.operatorId ?? "__NO_OPERATOR__",
                createdByUserId: user.sub
              }
            : undefined,
          
      include: {
        operator: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findOne(id: string, user: AuthUserPayload) {
    const route = await this.prisma.route.findUnique({
      where: { id },
      include: {
        operator: true
      }
    });

    if (!route) {
      throw new NotFoundException("Route not found");
    }

    assertOperatorAccess(user, route.operatorId);

    return route;
  }

  async update(id: string, dto: UpdateRouteDto, user: AuthUserPayload) {
    const existingRoute = await this.prisma.route.findUnique({
      where: { id },
      include: {
        trips: true
      }
    });

    if (!existingRoute) {
      throw new NotFoundException("Route not found");
    }

    assertOperatorAccess(user, existingRoute.operatorId);

    const hasProtectedTrips = existingRoute.trips.some(
      (trip) =>
        trip.status === TripStatus.OPEN ||
        trip.status === TripStatus.FULL ||
        trip.confirmedCount > 0 ||
        trip.reservedCount > 0
    );

    const wantsToChangeRouteIdentity =
      dto.origin !== undefined ||
      dto.destination !== undefined ||
      dto.boardingPoint !== undefined ||
      dto.dropoffPoint !== undefined;

    if (hasProtectedTrips && wantsToChangeRouteIdentity) {
      throw new BadRequestException(
        "This route already has active trips or sold/held seats. Create a new route instead of changing its locations."
      );
    }

    const updateData: {
      origin?: string;
      originNormalized?: string;
      destination?: string;
      destinationNormalized?: string;
      boardingPoint?: string;
      boardingPointNormalized?: string;
      dropoffPoint?: string;
      estimatedMinutes?: number | null;
      basePriceRwf?: number;
    } = {};

    const finalOrigin = dto.origin?.trim() ?? existingRoute.origin;
    const finalDestination = dto.destination?.trim() ?? existingRoute.destination;

    if (dto.origin !== undefined || dto.destination !== undefined) {
      if (!finalOrigin || !finalDestination) {
        throw new BadRequestException("Origin and destination are required.");
      }

      if (
        normalizeLocationName(finalOrigin) ===
        normalizeLocationName(finalDestination)
      ) {
        throw new BadRequestException("Origin and destination cannot be the same.");
      }
    }

    if (dto.origin !== undefined) {
      updateData.origin = finalOrigin;
      updateData.originNormalized = normalizeLocationName(finalOrigin);
    }

    if (dto.destination !== undefined) {
      updateData.destination = finalDestination;
      updateData.destinationNormalized = normalizeLocationName(finalDestination);
    }

    if (dto.boardingPoint !== undefined) {
      const boardingPoint = dto.boardingPoint.trim();

      if (!boardingPoint) {
        throw new BadRequestException("Boarding point is required.");
      }

      updateData.boardingPoint = boardingPoint;
      updateData.boardingPointNormalized = normalizeLocationName(boardingPoint);
    }

    if (dto.dropoffPoint !== undefined) {
      const dropoffPoint = dto.dropoffPoint.trim();

      if (!dropoffPoint) {
        throw new BadRequestException("Drop-off point is required.");
      }

      updateData.dropoffPoint = dropoffPoint;
    }

    if (dto.estimatedMinutes !== undefined) {
      updateData.estimatedMinutes = dto.estimatedMinutes;
    }

    if (dto.basePriceRwf !== undefined) {
      if (dto.basePriceRwf <= 0) {
        throw new BadRequestException("Base price must be greater than zero.");
      }

      updateData.basePriceRwf = dto.basePriceRwf;
    }

    const updatedRoute = await this.prisma.route.update({
      where: { id },
      data: updateData
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "ROUTE_UPDATED",
      entityType: "Route",
      entityId: updatedRoute.id,
      metadata: {
        operatorId: updatedRoute.operatorId,
        updatedFields: updateData
      }
    });

    return updatedRoute;
  }
}
