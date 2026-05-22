import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { BusesService } from "./buses.service";
import { CreateBusDto } from "./dto/create-bus.dto";
import { UpdateBusDto } from "./dto/update-bus.dto";

@Controller("buses")
export class BusesController {
  constructor(private readonly busesService: BusesService) {}

  @Post()
  create(@Body() dto: CreateBusDto) {
    return this.busesService.create(dto);
  }

  @Get()
  findAll() {
    return this.busesService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.busesService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateBusDto) {
    return this.busesService.update(id, dto);
  }
}
