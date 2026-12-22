import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, prismaMock, SandboxMock } = vi.hoisted(() => ({
  getSession: vi.fn(),
  prismaMock: {
    project: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    file: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    sandbox: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
  SandboxMock: {
    create: vi.fn(),
    getInfo: vi.fn(),
    pause: vi.fn(),
    connect: vi.fn(),
    kill: vi.fn(),
  },
}));

vi.mock("auth", () => ({
  auth: {
    api: {
      getSession,
    },
  },
  fromNodeHeaders: (headers: unknown) => headers,
}));

vi.mock("database", () => ({
  prisma: prismaMock,
  SandboxStatus: {
    RUNNING: "RUNNING",
    PAUSED: "PAUSED",
    RESUMED: "RESUMED",
    STOPPED: "STOPPED",
    TERMINATED: "TERMINATED",
  },
  TerminalStatus: {
    CONNECTED: "CONNECTED",
    DISCONNECTED: "DISCONNECTED",
  },
  FileType: {
    FOLDER: "FOLDER",
    FILE: "FILE",
  },
}));

vi.mock("e2b", () => ({
  Sandbox: SandboxMock,
}));

import ProjectRoute from "../../src/routes/project.route.ts";
import Fileroute from "../../src/routes/file.route.ts";
import SandboxRoute from "../../src/routes/sandbox.route.ts";
import { E2B_SANDBOX_ID, FILE_ID, PARENT_ID, PROJECT_ID, SANDBOX_ID, TEST_USER_ID } from "../controllers/helper";

function authenticate() {
  getSession.mockResolvedValue({
    user: { id: TEST_USER_ID },
    session: { id: "test-session" },
  });
}

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/v1", ProjectRoute);
  app.use("/api/v1", Fileroute);
  app.use("/api/v1", SandboxRoute);

  return app;
}

beforeEach(() => {
  vi.resetAllMocks();
  authenticate();
});

describe("real route mounts", () => {
  it("mounts the project routes", async () => {
    prismaMock.project.create.mockResolvedValue({
      id: PROJECT_ID,
    });

    const response = await request(createTestApp())
      .post("/api/v1/projects")
      .send({ name: "Demo", language: "typescript" });

    expect(response.status).toBe(201);
  });

  it("mounts the file routes", async () => {
    prismaMock.project.findUnique.mockResolvedValue({
      id: PROJECT_ID,
    });
    prismaMock.file.findFirst.mockResolvedValue({
      parentId: PARENT_ID,
      type: "FOLDER",
    });
    prismaMock.file.create.mockResolvedValue({
        id: FILE_ID
    });

    const response = await request(createTestApp())
        .post(`/api/v1/project/${PROJECT_ID}/files`)
        .send({
            parentId: PARENT_ID,
            name: "index.ts",
            path: "/index.ts",
            content: "console.log('hi');",
            type: "FILE"
        });

    expect(response.status).toBe(201);
  });

  it("mounts the sandbox routes", async () => {
    prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
    prismaMock.sandbox.findFirst.mockResolvedValue({
      id: SANDBOX_ID,
      e2bSandboxId: E2B_SANDBOX_ID,
      status: "RUNNING",
    });

    const response = await request(createTestApp())
      .get(`/api/v1/sandbox/${PROJECT_ID}`);

    expect(response.status).toBe(200);
  });
});
