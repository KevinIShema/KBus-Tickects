import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { CreateRouteDto } from "./dto/create-route.dto";
import { UpdateRouteDto } from "./dto/update-route.dto";
import { RoutesService } from "./routes.service";

@Controller("routes")
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post()
  create(@Body() dto: CreateRouteDto) {
    return this.routesService.create(dto);
  }

  @Get()
  findAll() {
    return this.routesService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.routesService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateRouteDto) {
    return this.routesService.update(id, dto);
  }
}
