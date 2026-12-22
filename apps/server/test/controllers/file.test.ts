import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  TEST_USER_ID,
  PROJECT_ID,
  FILE_ID,
  PARENT_ID,
  authenticateAs,
} from "./helper";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    project: {
      findFirst: vi.fn(),
      findUnique: vi.fn()
    },
    file: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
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

import { createFile } from "../../src/controllers/file/createFile.controller";
import { getAllFiles } from "../../src/controllers/file/getAllFiles.controller";
import { updateFile } from "../../src/controllers/file/update.controller";

function createApp() {
  const app = express();
  app.use(express.json());
  app.use(authenticateAs(TEST_USER_ID));

  app.post("/project/:projectId/files", createFile);
  app.get("/project/:projectId/files", getAllFiles);
  app.put("/project/:projectId/files/:fileId", updateFile);

  return app;
}

describe("file routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a file", async () => {
    prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
    prismaMock.file.findFirst.mockResolvedValue({
      id: PARENT_ID,
      type: "FOLDER",
    });
    prismaMock.file.create.mockResolvedValue({ id: FILE_ID });

    const response = await request(createApp())
      .post(`/project/${PROJECT_ID}/files`)
      .send({
        parentId: PARENT_ID,
        name: "index.ts",
        path: "/index.ts",
        content: "console.log('hi');",
        type: "FILE",
      });

    expect(response.status).toBe(201);
    expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
      where: {
        id: PROJECT_ID,
        userId: TEST_USER_ID,
      },
    });
    expect(prismaMock.file.findFirst).toHaveBeenCalledWith({
      where: {
        id: PARENT_ID,
        projectId: PROJECT_ID,
        type: "FOLDER",
      },
    });
    expect(prismaMock.file.create).toHaveBeenCalledWith({
      data: {
        projectId: PROJECT_ID,
        parentId: PARENT_ID,
        name: "index.ts",
        path: "/index.ts",
        content: "console.log('hi');",
        type: "FILE",
      },
    });
  });

  it("rejects an invalid file body", async () => {
    const response = await request(createApp())
      .post(`/project/${PROJECT_ID}/files`)
      .send({
        parentId: PARENT_ID,
        name: "index.ts",
      });

    expect(response.status).toBe(400);
    expect(prismaMock.file.create).not.toHaveBeenCalled();
  });

  it("updates a file", async () => {
    prismaMock.file.findUnique.mockResolvedValue({
      id: FILE_ID,
      projectId: PROJECT_ID,
    });
    prismaMock.file.update.mockResolvedValue({
      id: FILE_ID,
    });

    const response = await request(createApp())
      .put(`/project/${PROJECT_ID}/files/${FILE_ID}`)
      .send({
        newName: "main.ts",
        newContent: "console.log('updated');",
        newPath: "/main.ts",
      });

    expect(response.status).toBe(200);
    expect(prismaMock.file.findUnique).toHaveBeenCalledWith({
      where: {
        id: FILE_ID,
        projectId: PROJECT_ID,
        project: {
          userId: TEST_USER_ID,
        },
      },
    });
    expect(prismaMock.file.update).toHaveBeenCalledWith({
      where: {
        id: FILE_ID,
      },
      data: {
        name: "main.ts",
        content: "console.log('updated');",
        path: "/main.ts",
      },
    });
  });

  it("lists files for a project owned by the authenticated user", async () => {
    prismaMock.file.findMany.mockResolvedValue([
      {
        id: FILE_ID,
        projectId: PROJECT_ID,
        parentId: PARENT_ID,
        name: "index.ts",
        path: "/index.ts",
        content: "console.log('hi');",
        type: "FILE",
      },
    ]);

    const response = await request(createApp()).get(
      `/project/${PROJECT_ID}/files`,
    );

    expect(response.status).toBe(200);
    expect(prismaMock.file.findMany).toHaveBeenCalledWith({
      where: {
        projectId: PROJECT_ID,
        project: {
          userId: TEST_USER_ID,
        },
      },
    });
    expect(response.body.files).toHaveLength(1);
  });
});
