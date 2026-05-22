import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRouteDto } from "./dto/create-route.dto";
import { UpdateRouteDto } from "./dto/update-route.dto";

@Injectable()
export class RoutesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRouteDto) {
    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return this.prisma.route.create({
      data: {
        operatorId: dto.operatorId,
        origin: dto.origin,
        destination: dto.destination,
        boardingPoint: dto.boardingPoint,
        dropoffPoint: dto.dropoffPoint,
        estimatedMinutes: dto.estimatedMinutes,
        basePriceRwf: dto.basePriceRwf
      }
    });
  }

  findAll() {
    return this.prisma.route.findMany({
      include: {
        operator: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findOne(id: string) {
    const route = await this.prisma.route.findUnique({
      where: { id },
      include: {
        operator: true
      }
    });

    if (!route) {
      throw new NotFoundException("Route not found");
    }

    return route;
  }

  async update(id: string, dto: UpdateRouteDto) {
    await this.findOne(id);

    return this.prisma.route.update({
      where: { id },
      data: dto
    });
  }
}
