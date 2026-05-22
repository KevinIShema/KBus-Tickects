import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBusDto } from "./dto/create-bus.dto";
import { UpdateBusDto } from "./dto/update-bus.dto";

@Injectable()
export class BusesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBusDto) {
    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return this.prisma.bus.create({
      data: {
        operatorId: dto.operatorId,
        plateNumber: dto.plateNumber,
        capacity: dto.capacity,
        busType: dto.busType,
        amenities: dto.amenities ?? []
      }
    });
  }

  findAll() {
    return this.prisma.bus.findMany({
      include: {
        operator: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findOne(id: string) {
    const bus = await this.prisma.bus.findUnique({
      where: { id },
      include: {
        operator: true
      }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    return bus;
  }

  async update(id: string, dto: UpdateBusDto) {
    await this.findOne(id);

    return this.prisma.bus.update({
      where: { id },
      data: dto
    });
  }
}
