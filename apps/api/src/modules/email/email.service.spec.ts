import { Test, TestingModule } from "@nestjs/testing";
import { EmailService } from "./email.service";
import { Mailer } from "../../utils/mailer";

jest.mock("../../utils/mailer", () => ({
  Mailer: {
    sendMail: jest.fn().mockResolvedValue({ messageId: "test-id" })
  }
}));

describe("EmailService", () => {
  let service: EmailService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmailService]
    }).compile();

    service = module.get<EmailService>(EmailService);
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should call Mailer.sendMail with password reset details", async () => {
    const email = "test@example.com";
    const link = "http://example.com/reset";

    await service.sendPasswordResetEmail(email, link);

    expect(Mailer.sendMail).toHaveBeenCalledWith({
      to: email,
      subject: "K-BUS Password Reset",
      html: expect.stringContaining(link)
    });
  });
});
