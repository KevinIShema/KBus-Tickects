import * as winston from "winston";
import { LoggerService } from "@nestjs/common";

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white"
};

winston.addColors(colors);

const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.printf(
    (info) => `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message}`
  )
);

const isProduction = process.env.NODE_ENV === "production";

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize({ all: true })
    )
  })
];

// Add file logging only in non-production environments to avoid file-system/serverless permission errors
if (!isProduction) {
  transports.push(
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      format: winston.format.uncolorize()
    }),
    new winston.transports.File({
      filename: "logs/combined.log",
      format: winston.format.uncolorize()
    })
  );
}

export const logger = winston.createLogger({
  level: isProduction ? "info" : "debug",
  levels,
  format,
  transports
});

/**
 * Custom Logger utility class for standard and simple log management.
 */
export class LoggerUtil {
  public static error(message: string, trace?: string) {
    logger.error(trace ? `${message} \nTrace: ${trace}` : message);
  }

  public static warn(message: string) {
    logger.warn(message);
  }

  public static info(message: string) {
    logger.info(message);
  }

  public static http(message: string) {
    logger.http(message);
  }

  public static debug(message: string) {
    logger.debug(message);
  }
}

/**
 * NestJS custom logger wrapper that delegates to winston.
 * Can be passed to NestFactory.create(AppModule, { logger: new WinstonLogger() })
 */
export class WinstonLogger implements LoggerService {
  log(message: any, ...optionalParams: any[]) {
    logger.info(this.formatMessage(message, optionalParams));
  }
  error(message: any, ...optionalParams: any[]) {
    logger.error(this.formatMessage(message, optionalParams));
  }
  warn(message: any, ...optionalParams: any[]) {
    logger.warn(this.formatMessage(message, optionalParams));
  }
  debug(message: any, ...optionalParams: any[]) {
    logger.debug(this.formatMessage(message, optionalParams));
  }
  verbose(message: any, ...optionalParams: any[]) {
    logger.debug(this.formatMessage(message, optionalParams));
  }

  private formatMessage(message: any, optionalParams: any[]): string {
    const context = optionalParams.length > 0 ? `[${optionalParams[optionalParams.length - 1]}] ` : "";
    return `${context}${message}`;
  }
}
