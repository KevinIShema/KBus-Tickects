import { LoggerUtil, logger } from "./logger";

describe("LoggerUtil", () => {
  let loggerSpy: jest.SpyInstance;

  beforeEach(() => {
    loggerSpy = jest.spyOn(logger, "log").mockImplementation(() => logger);
  });

  afterEach(() => {
    loggerSpy.mockRestore();
  });

  it("should log error message", () => {
    LoggerUtil.error("Test error message");
    expect(loggerSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        level: "error",
        message: "Test error message"
      })
    );
  });

  it("should log info message", () => {
    LoggerUtil.info("Test info message");
    expect(loggerSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        level: "info",
        message: "Test info message"
      })
    );
  });
});
