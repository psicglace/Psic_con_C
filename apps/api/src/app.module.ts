import { Controller, Get, Module } from "@nestjs/common";

@Controller("health")
class HealthController {
  @Get()
  check() {
    return { status: "ok", service: "psicologia-con-cecil-api" };
  }
}

@Module({ controllers: [HealthController] })
export class AppModule {}
