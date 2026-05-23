import { Injectable, NotFoundException } from "@nestjs/common";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOperatorDto } from "./dto/create-operator.dto";
import { UpdateOperatorStatusDto } from "./dto/update-operator-status.dto";

@Injectable()
export class OperatorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateOperatorDto) {
    return this.prisma.operator.create({
      data: dto
    });
  }

  findAll() {
    return this.prisma.operator.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findMine(user: AuthUserPayload) {
    if (!user.operatorId) {
      throw new NotFoundException("Operator account is not linked to an operator");
    }

    const operator = await this.prisma.operator.findUnique({
      where: {
        id: user.operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return operator;
  }

  async findOne(id: string) {
    const operator = await this.prisma.operator.findUnique({
      where: {
        id
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return operator;
  }

  async updateStatus(id: string, dto: UpdateOperatorStatusDto) {
    await this.findOne(id);

    return this.prisma.operator.update({
      where: {
        id
      },
      data: {
        status: dto.status
      }
    });
  }
}
