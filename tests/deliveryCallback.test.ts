import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique, create, transitionOutbox } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  create: vi.fn(),
  transitionOutbox: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ prisma: { outboxMessage: { findUnique }, deliveryEvent: { create } } }));
vi.mock("@/lib/domain/transitions", () => ({ transitionOutbox }));

import { GET, POST } from "@/app/api/webhook/afromessage/callback/route";

const TOKEN = "token-1234567890abcdef";
const BASE = "https://app.test/api/webhook/afromessage/callback";

describe("AfroMessage delivery callback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    transitionOutbox.mockResolvedValue(true);
    findUnique.mockImplementation(async ({ where }) => (where.callbackToken === TOKEN ? { id: 7 } : null));
  });

  it.each(["&message_id=m1&status=DELIVRD", "?message_id=m1&status=DELIVRD", "?status=DELIVRD&message_id=m1"])(
    "marks the message delivered from a GET with %s",
    async (suffix) => {
      const res = await GET(new Request(`${BASE}?token=${TOKEN}${suffix}`));
      expect(res.status).toBe(200);
      expect(transitionOutbox.mock.calls[0].slice(1, 3)).toEqual([7, "delivered"]);
      expect(create.mock.calls[0][0].data.rawPayload.message_id).toBe("m1");
    }
  );
  it("still accepts a JSON POST", async () => {
    const res = await POST(
      new Request(`${BASE}?token=${TOKEN}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: "UNDELIV" }),
      })
    );
    expect(res.status).toBe(200);
    expect(transitionOutbox.mock.calls[0][2]).toBe("failed");
  });
  it("refuses a missing or wrong token", async () => {
    expect((await GET(new Request(`${BASE}?status=DELIVRD`))).status).toBe(401);
    expect((await GET(new Request(`${BASE}?token=wrong-1234567890abcd&status=DELIVRD`))).status).toBe(401);
    expect(transitionOutbox).not.toHaveBeenCalled();
  });
});
