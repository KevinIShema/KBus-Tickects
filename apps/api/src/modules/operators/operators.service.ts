import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOperatorDto } from "./dto/create-operator.dto";
import { UpdateOperatorDto } from "./dto/update-operator.dto";

@Injectable()
export class OperatorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateOperatorDto) {
    return this.prisma.operator.create({
      data: {
        legalName: dto.legalName,
        tradingName: dto.tradingName,
        tin: dto.tin,
        ruraLicenseNo: dto.ruraLicenseNo,
        phoneNumber: dto.phoneNumber,
        email: dto.email
      }
    });
  }

  findAll() {
    return this.prisma.operator.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findOne(id: string) {
    const operator = await this.prisma.operator.findUnique({
      where: { id }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return operator;
  }

  async update(id: string, dto: UpdateOperatorDto) {
    await this.findOne(id);

    return this.prisma.operator.update({
      where: { id },
      data: dto
    });
  }
}
