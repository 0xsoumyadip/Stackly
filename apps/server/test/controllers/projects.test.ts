import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TEST_USER_ID, PROJECT_ID, authenticateAs } from "./helper";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    project: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    file: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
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
    FILE: "FILE",
    FOLDER: "FOLDER",
  },
}));

import { createProject } from "../../src/controllers/projects/createProject.controller";
import { getAllProjects } from "../../src/controllers/projects/getAllProjects.controller";

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use(authenticateAs(TEST_USER_ID));

  app.post("/projects", createProject);
  app.get("/projects", getAllProjects);

  return app;
}

describe("projects routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a project for the authenticated user", async () => {
    prismaMock.project.create.mockResolvedValue({ id: PROJECT_ID });

    const response = await request(createTestApp())
      .post("/projects")
      .send({ name: "Demo", language: "typescript" });

    expect(response.status).toBe(201);
    expect(prismaMock.project.create).toHaveBeenCalledWith({
      data: {
        userId: TEST_USER_ID,
        name: "Demo",
        language: "typescript",
      },
    });
  });

  it("rejects an invalid project body", async () => {
    const response = await request(createTestApp()).post("/projects").send({
      language: "typescript",
    });

    expect(response.status).toBe(400);
    expect(prismaMock.project.create).not.toHaveBeenCalled();
  });

  it("lists only the authenticated user's projects", async () => {
    prismaMock.project.findMany.mockResolvedValue([
      { id: PROJECT_ID, name: "Demo" },
    ]);

    const response = await request(createTestApp()).get("/projects");

    expect(response.status).toBe(200);
    expect(prismaMock.project.findMany).toHaveBeenCalledWith({
      where: { userId: TEST_USER_ID },
    });
  });
});
