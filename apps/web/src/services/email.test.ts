import { beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/lib/config";
import { createMailer, renderTemplate } from "./email";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

describe("renderTemplate", () => {
  it("escapes text and attributes", () => {
    const html = renderTemplate([
      { type: "heading", content: "A < B & C" },
      { type: "button", content: "Go", url: 'https://x.test/?a=1&b="2"' },
    ]);
    expect(html).toContain("A &lt; B &amp; C");
    expect(html).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
  });
});

describe("createMailer", () => {
  beforeEach(() => {
    send.mockReset();
    config.resendApiKey = "test-key";
  });

  it("counts returned errors and thrown errors as rejected", async () => {
    send
      .mockResolvedValueOnce({ data: { id: "1" }, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "bad domain" } })
      .mockRejectedValueOnce(new Error("network"));
    const result = await createMailer()(["a@x.test", "b@x.test", "c@x.test"], "s", "h");
    expect(result).toEqual({ sent: 1, rejected: 2 });
  });

  it("throws before sending when no key is configured", () => {
    config.resendApiKey = undefined;
    expect(() => createMailer()).toThrow("RESEND_API_KEY");
  });
});
