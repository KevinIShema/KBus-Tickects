import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { LoginPassengerDto } from "./dto/login-passenger.dto";
import { RegisterPassengerDto } from "./dto/register-passenger.dto";
import { UpdatePassengerProfileDto } from "./dto/update-passenger-profile.dto";
import { PassengersService } from "./passengers.service";


@Controller("passengers")
export class PassengersController {
  constructor(private readonly passengersService: PassengersService) {}

  @Post("register")
  register(@Body() dto: RegisterPassengerDto) {
    return this.passengersService.register(dto);
  }

  @Post("login")
  login(@Body() dto: LoginPassengerDto) {
    console.log("LOGIN BODY:", dto);
    return this.passengersService.login(dto);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUserPayload) {
    return this.passengersService.me(user.sub);
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  updateProfile(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: UpdatePassengerProfileDto
  ) {
    return this.passengersService.updateProfile(user.sub, dto);
  }

  @Get("me/tickets")
  @UseGuards(JwtAuthGuard)
  myTickets(@CurrentUser() user: AuthUserPayload) {
    return this.passengersService.myTickets(user.sub);
  }
}