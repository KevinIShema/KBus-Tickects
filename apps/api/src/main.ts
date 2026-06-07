import helmet from "helmet";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";
import stopsRouter from "./stops/stops.routes";
// import operatorStopRequestsRouter from "./operator-stop-requests/operator-stop-requests.routes";






async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use("/api/stops", stopsRouter);
  // app.use("/api/operator/stop-requests", operatorStopRequestsRouter);
  








  const readOrigins = (value?: string) => {
    return (value || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
  };

  const allowedOrigins = [
    ...readOrigins(process.env.CORS_ORIGINS),
    ...readOrigins(process.env.ADMIN_PANEL_URL),
    ...readOrigins(process.env.OPERATOR_PORTAL_URL),
    ...readOrigins(process.env.PASSENGER_APP_URL),
    ...readOrigins(process.env.DRIVER_APP_URL),
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://localhost:8081",
    "http://localhost:19006"
  ];

  app.enableCors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      console.error(`CORS blocked origin: ${origin}`);
      console.error("Allowed origins:", allowedOrigins);

      callback(new Error(`CORS blocked origin: ${origin}`), false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  });

  app.setGlobalPrefix("api");

  app.useGlobalFilters(new GlobalExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );

  const port = Number(process.env.PORT || process.env.API_PORT || 4000);

  await app.listen(port, "0.0.0.0");

  console.log(`K-BUS API running on port ${port}/api`);
}

bootstrap();
