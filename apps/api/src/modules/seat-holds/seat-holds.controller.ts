// import { Body, Controller, Post } from "@nestjs/common";
// import { CreateSeatHoldDto } from "./dto/create-seat-hold.dto";
// import { SeatHoldsService } from "./seat-holds.service";

// @Controller("api/seat-holds")
// export class SeatHoldsController {
//   constructor(private readonly seatHoldsService: SeatHoldsService) {}

//   @Post()
//   create(@Body() dto: CreateSeatHoldDto) {
//     return this.seatHoldsService.create(dto);
//   }

//   @Post("cleanup-expired")
//   cleanupExpiredHolds() {
//     return this.seatHoldsService.cleanupExpiredHolds();
//   }
// }



import { Body, Controller, Post, Param } from "@nestjs/common";
import { CreateSeatHoldDto } from "./dto/create-seat-hold.dto";
import { SeatHoldsService } from "./seat-holds.service";

@Controller("seat-holds")
export class SeatHoldsController {
  constructor(private readonly seatHoldsService: SeatHoldsService) {}

  @Post()
  create(@Body() dto: CreateSeatHoldDto) {
    return this.seatHoldsService.create(dto);
  }

  @Post("cleanup-expired")
  cleanupExpiredHolds() {
    return this.seatHoldsService.cleanupExpiredHolds();
  }


  @Post(":id/release")
  releaseHold(@Param("id") id: string) {
    return this.seatHoldsService.releaseHold(id);
  }
}