import { Controller, Get } from "@nestjs/common";

@Controller()
export class RootController {
  @Get()
  index() {
    return {
      service: "K-BUS Ticketing API",
      status: "running",
      version: "0.1.0",
      health: "/api/health",
      timestamp: new Date().toISOString()
    };
  }
}
