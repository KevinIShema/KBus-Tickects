import { Mailer } from "./mailer";
import * as nodemailer from "nodemailer";

jest.mock("nodemailer", () => {
  const sendMailMock = jest.fn().mockResolvedValue({ messageId: "test-message-id" });
  return {
    createTransport: jest.fn().mockReturnValue({
      sendMail: sendMailMock
    })
  };
});

describe("Mailer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should send email using nodemailer", async () => {
    const sendMailSpy = (nodemailer.createTransport as jest.Mock)().sendMail;
    const options = {
      to: "recipient@example.com",
      subject: "Test Subject",
      html: "<p>Test Html</p>"
    };

    const result = await Mailer.sendMail(options);

    expect(nodemailer.createTransport).toHaveBeenCalled();
    expect(sendMailSpy).toHaveBeenCalledWith({
      from: expect.any(String),
      to: options.to,
      subject: options.subject,
      html: options.html
    });
    expect(result).toEqual({ messageId: "test-message-id" });
  });

  it("should use custom from address if provided", async () => {
    const sendMailSpy = (nodemailer.createTransport as jest.Mock)().sendMail;
    const options = {
      to: "recipient@example.com",
      subject: "Test Subject",
      html: "<p>Test Html</p>",
      from: "custom@example.com"
    };

    await Mailer.sendMail(options);

    expect(sendMailSpy).toHaveBeenCalledWith({
      from: "custom@example.com",
      to: options.to,
      subject: options.subject,
      html: options.html
    });
  });
});
