import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession } = vi.hoisted(() => ({
  getSession: vi.fn(),
}));

vi.mock("auth", () => ({
  auth: {
    api: {
      getSession,
    },
  },
  fromNodeHeaders: (headers: unknown) => headers,
}));

import { authentication } from "../src/middlewares/authentication.middleware";

function createApp() {
  const app = express();
  app.get("/protected", authentication, (req, res) => {
    res.json({ userId: req.user.id });
  });

  return app;
}

describe("authentication middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when there is no session", async () => {
    getSession.mockResolvedValue(null);

    const response = await request(createApp()).get("/protected");

    expect(response.status).toBe(401);
  });

  it("attaches the session user", async () => {
    getSession.mockResolvedValue({
      user: { id: "user-123" },
      session: { id: "session-123" },
    });

    const response = await request(createApp()).get("/protected");

    expect(response.status).toBe(200);
    expect(response.body.userId).toBe("user-123");
  });
});
