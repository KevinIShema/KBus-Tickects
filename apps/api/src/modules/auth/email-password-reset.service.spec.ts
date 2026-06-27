import { Test, TestingModule } from "@nestjs/testing";
import { EmailPasswordResetService } from "./email-password-reset.service";
import { Mailer } from "../../utils/mailer";

jest.mock("../../utils/mailer", () => ({
  Mailer: {
    sendMail: jest.fn().mockResolvedValue({ messageId: "test-id" })
  }
}));

describe("EmailPasswordResetService", () => {
  let service: EmailPasswordResetService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmailPasswordResetService]
    }).compile();

    service = module.get<EmailPasswordResetService>(EmailPasswordResetService);
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should call Mailer.sendMail with reset link and name", async () => {
    const email = "user@example.com";
    const name = "John Doe";
    const link = "http://example.com/reset";

    await service.sendResetLink(email, name, link);

    expect(Mailer.sendMail).toHaveBeenCalledWith({
      to: email,
      subject: "K-BUS Password Reset",
      html: expect.stringContaining("Hello John Doe")
    });
  });
});
