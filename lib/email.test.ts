import { describe, it, expect, vi, beforeEach } from "vitest";

const sendMock = vi.fn().mockResolvedValue({ data: { id: "email_123" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(function Resend() {
    return { emails: { send: sendMock } };
  }),
}));

import { sendContactEmail } from "./email";

beforeEach(() => {
  sendMock.mockClear();
  process.env.RESEND_API_KEY = "test-key";
});

describe("sendContactEmail", () => {
  it("sends an email with the submitted fields", async () => {
    await sendContactEmail({
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Let's work together.",
    });

    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "adam@immerse.online",
        subject: expect.stringContaining("Jane Doe"),
        text: expect.stringContaining("Let's work together."),
      })
    );
  });
});
