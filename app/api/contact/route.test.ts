import { describe, it, expect, vi, beforeEach } from "vitest";

const sendContactEmailMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/email", () => ({ sendContactEmail: sendContactEmailMock }));

import { POST } from "./route";

beforeEach(() => {
  sendContactEmailMock.mockClear();
});

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

describe("POST /api/contact", () => {
  it("sends the email and returns 200 for a valid submission", async () => {
    const res = await POST(
      makeRequest({ name: "Jane", email: "jane@example.com", message: "Hi", company: "" })
    );
    expect(res.status).toBe(200);
    expect(sendContactEmailMock).toHaveBeenCalledWith({
      name: "Jane",
      email: "jane@example.com",
      message: "Hi",
    });
  });

  it("rejects the submission when the honeypot field is filled", async () => {
    const res = await POST(
      makeRequest({ name: "Bot", email: "bot@example.com", message: "spam", company: "filled" })
    );
    expect(res.status).toBe(400);
    expect(sendContactEmailMock).not.toHaveBeenCalled();
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await POST(makeRequest({ name: "", email: "", message: "", company: "" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when the request body is not valid JSON", async () => {
    const req = new Request("http://localhost/api/contact", {
      method: "POST",
      body: "not valid json{",
      headers: { "content-type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(sendContactEmailMock).not.toHaveBeenCalled();
  });
});
