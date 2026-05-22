import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { CreateOperatorDto } from "./dto/create-operator.dto";
import { UpdateOperatorDto } from "./dto/update-operator.dto";
import { OperatorsService } from "./operators.service";

@Controller("operators")
export class OperatorsController {
  constructor(private readonly operatorsService: OperatorsService) {}

  @Post()
  create(@Body() dto: CreateOperatorDto) {
    return this.operatorsService.create(dto);
  }

  @Get()
  findAll() {
    return this.operatorsService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.operatorsService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateOperatorDto) {
    return this.operatorsService.update(id, dto);
  }
}
