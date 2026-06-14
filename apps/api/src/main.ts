
// import helmet from "helmet";
// import { ValidationPipe } from "@nestjs/common";
// import { NestFactory } from "@nestjs/core";
// import { AppModule } from "./app.module";
// import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);

//   // 1. Secure app headers early
//   app.use(helmet());

//   // 2. Set global prefix immediately so NestJS configures its routing context safely
//   app.setGlobalPrefix("api");

//   // 3. Resolve and aggregate allowed CORS origins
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

//   // 4. Enhanced CORS Configuration to prevent local device network dropouts
//   app.enableCors({
//     origin(origin, callback) {
//       // Allow requests with no origin header (common in mobile app fetch clients, postman, curl)
//       if (!origin) {
//         callback(null, true);
//         return;
//       }

//       // Allow matching exact production/development domains from config arrays
//       if (allowedOrigins.includes(origin)) {
//         callback(null, true);
//         return;
//       }

//       // DEVELOPMENT SAFETY NET: Allow local wireless addresses dynamically (10.x.x.x or 192.168.x.x)
//       // This matches your React Native local network configurations seamlessly
//       if (origin.startsWith("http://10.") || origin.startsWith("http://192.168.")) {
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


//   // 6. Attach global filters, pipes, and transforms
//   app.useGlobalFilters(new GlobalExceptionFilter());

//   app.useGlobalPipes(
//     new ValidationPipe({
//       whitelist: true,
//       transform: true,
//       forbidNonWhitelisted: true
//     })
//   );

//   // 7. Bind networking interface to catch global local router transmissions
//   const port = Number(process.env.PORT || process.env.API_PORT || 4000);
  
//   // Binding specifically to "0.0.0.0" is what allows your physical phone to discover this machine on the network!
//   await app.listen(port, "0.0.0.0");

//   console.log(`K-BUS API running on port ${port}/api`);
  
// }

// bootstrap();





import helmet from "helmet";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    // secure headers
    app.use(helmet());

    // set API prefix

    app.setGlobalPrefix("api");

    // read comma separated env string safely
    const readOrigins = (value?: string) =>
      (value || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const allowedOrigins = [
      ...readOrigins(process.env.CORS_ORIGINS),
      ...readOrigins(process.env.ADMIN_PANEL_URL),
      ...readOrigins(process.env.OPERATOR_PORTAL_URL),
      ...readOrigins(process.env.PASSENGER_APP_URL),
      ...readOrigins(process.env.DRIVER_APP_URL),
      // generic local dev fallbacks (any localhost port)
      "http://localhost",
      "http://127.0.0.1",
      // explicit ports often used in this project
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
    ].filter(Boolean);

    // log allowed origins so you can see what's configured
    console.log("CORS allowed origins at startup:", allowedOrigins);

    app.enableCors({
      origin(origin, callback) {
        // allow requests without Origin (curl, Postman, mobile fetch)
        if (!origin) {
          callback(null, true);
          return;
        }

        // allow exact configured origins
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        // allow any localhost with arbitrary port (dev convenience)
        if (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")) {
          callback(null, true);
          return;
        }

        // allow local network addresses if needed
        if (origin.startsWith("http://10.") || origin.startsWith("http://192.168.")) {
          callback(null, true);
          return;
        }

        console.error(`CORS blocked origin: ${origin}`);
        callback(new Error(`CORS blocked origin: ${origin}`), false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "Accept"]
    });

    // global exception filter and validation
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true
      })
    );

    // enable shutdown hooks (graceful shutdown)
    app.enableShutdownHooks();

    const port = Number(process.env.PORT || process.env.API_PORT || 4000);
    await app.listen(port, "0.0.0.0");
    console.log(`K-BUS API running on port ${port}/api`);
  } catch (err) {
    console.error("Failed to bootstrap application:", err);
    process.exit(1);
  }
}

bootstrap();