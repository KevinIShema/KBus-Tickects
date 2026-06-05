// import { IsInt, IsPhoneNumber, IsString, Min } from "class-validator";

// export class CreateSeatHoldDto {
//   @IsString()
//   tripId: string;

//   @IsString()
//   phoneNumber: string;

//   @IsInt()
//   @Min(1)
//   passengerCount: number;
// }


// import { IsInt, IsPhoneNumber, IsString, Min } from "class-validator";

// export class CreateSeatHoldDto {
//   @IsString()
//   tripId!: string;


//   @IsInt()
//   @Min(1)
//   passengerCount!: number;
// }


import { IsInt, IsPhoneNumber, IsString, Min } from "class-validator";

export class CreateSeatHoldDto {
  @IsString()
  tripId!: string;

  @IsPhoneNumber("RW")
  phoneNumber!: string;

  @IsInt()
  @Min(1)
  passengerCount!: number;
}
