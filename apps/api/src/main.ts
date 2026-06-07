// import helmet from "helmet";
// import { ValidationPipe } from "@nestjs/common";
// import { NestFactory } from "@nestjs/core";
// import { AppModule } from "./app.module";
// import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";
// import stopsRouter from "./stops/stops.routes";

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);

//   app.use(helmet());

//   const readOrigins = (value?: string) => {
//     return (value || "")
//       .split(",")
//       .map((origin) => origin.trim())
//       .filter(Boolean);
//   };

//   const allowedOrigins = [
//     ...readOrigins(process.env.CORS_ORIGINS),
//     ...readOrigins(process.env.ADMIN_PANEL_URL),
//     ...readOrigins(process.env.OPERATOR_PORTAL_URL),
//     ...readOrigins(process.env.PASSENGER_APP_URL),
//     ...readOrigins(process.env.DRIVER_APP_URL),
//     "http://localhost:3000",
//     "http://127.0.0.1:3000",
//     "http://localhost:3001",
//     "http://127.0.0.1:3001",
//     "http://localhost:3002",
//     "http://127.0.0.1:3002",
//     "http://localhost:8081",
//     "http://127.0.0.1:8081",
//     "http://localhost:19006",
//     "http://127.0.0.1:19006"
//   ];

//   app.enableCors({
//     origin(origin, callback) {
//       if (!origin) {
//         callback(null, true);
//         return;
//       }

//       if (allowedOrigins.includes(origin)) {
//         callback(null, true);
//         return;
//       }

//       console.error(`CORS blocked origin: ${origin}`);
//       console.error("Allowed origins:", allowedOrigins);

//       callback(new Error(`CORS blocked origin: ${origin}`), false);
//     },
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"]
//   });

//   // Important:
//   // This is a raw Express router, so mount it AFTER CORS.
//   // Keep "/api/stops" because Nest global prefix does not apply to raw app.use routes.
//   app.use("/api/stops", stopsRouter);

//   app.setGlobalPrefix("api");

//   app.useGlobalFilters(new GlobalExceptionFilter());

//   app.useGlobalPipes(
//     new ValidationPipe({
//       whitelist: true,
//       transform: true,
//       forbidNonWhitelisted: true
//     })
//   );

//   const port = Number(process.env.PORT || process.env.API_PORT || 4000);

//   await app.listen(port, "0.0.0.0");

//   console.log(`K-BUS API running on port ${port}/api`);
// }

// bootstrap();





import helmet from "helmet";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";
import stopsRouter from "./stops/stops.routes";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Secure app headers early
  app.use(helmet());

  // 2. Set global prefix immediately so NestJS configures its routing context safely
  app.setGlobalPrefix("api");

  // 3. Resolve and aggregate allowed CORS origins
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
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3002",
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "http://localhost:19006",
    "http://127.0.0.1:19006"
  ];

  // 4. Enhanced CORS Configuration to prevent local device network dropouts
  app.enableCors({
    origin(origin, callback) {
      // Allow requests with no origin header (common in mobile app fetch clients, postman, curl)
      if (!origin) {
        callback(null, true);
        return;
      }

      // Allow matching exact production/development domains from config arrays
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      // DEVELOPMENT SAFETY NET: Allow local wireless addresses dynamically (10.x.x.x or 192.168.x.x)
      // This matches your React Native local network configurations seamlessly
      if (origin.startsWith("http://10.") || origin.startsWith("http://192.168.")) {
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

  // 5. Mount raw Express routers AFTER CORS setup is completely attached
  // Retained prefix path "/api/stops" explicitly to prevent raw Express mapping bypasses
  app.use("/api/stops", stopsRouter);

  // 6. Attach global filters, pipes, and transforms
  app.useGlobalFilters(new GlobalExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );

  // 7. Bind networking interface to catch global local router transmissions
  const port = Number(process.env.PORT || process.env.API_PORT || 4000);
  
  // Binding specifically to "0.0.0.0" is what allows your physical phone to discover this machine on the network!
  await app.listen(port, "0.0.0.0");

  console.log(`K-BUS API running on port ${port}/api`);
}

bootstrap();