import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return {
      status: "ok",
      service: "kbus-api",
      timestamp: new Date().toISOString()
    };
  }
}
