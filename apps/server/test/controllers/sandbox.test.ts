import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock, SandboxMock } = vi.hoisted(() => ({
    prismaMock: {
        project: {
            findFirst: vi.fn(),
            findUnique: vi.fn()
        },
        sandbox: {
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn()
        }
    },
    SandboxMock: {
        create: vi.fn(),
        getInfo: vi.fn(),
        pause: vi.fn(),
        connect: vi.fn(),
        kill: vi.fn()
    }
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

vi.mock("e2b", () => ({
    Sandbox: SandboxMock
}))

import { startSandbox } from "../../src/controllers/sandbox/startSandbox.controller";
import { getSandbox } from "../../src/controllers/sandbox/getSandbox.controller";
import { authenticateAs, E2B_SANDBOX_ID, PROJECT_ID, SANDBOX_ID, TEST_USER_ID } from "./helper";
import { pauseSandbox } from "../../src/controllers/sandbox/pauseSandbox.controller";
import { deleteSandbox } from "../../src/controllers/sandbox/deleteSandbox.controller";

function createApp() {
    const app = express();
    app.use(express.json());
    app.use(authenticateAs(TEST_USER_ID));

    app.post("/sandbox/start/:projectId", startSandbox);
    app.post("/sandbox/:projectId/pause", pauseSandbox);
    app.delete("/sandbox/:projectId", deleteSandbox);
    app.get("/sandbox/:projectId", getSandbox);

    return app;
}

describe("sandbox routes", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    })

    it("create a new sandbox", async() => {
        prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
        prismaMock.sandbox.findUnique.mockResolvedValue(null);
        SandboxMock.create.mockResolvedValue({ sandboxId: E2B_SANDBOX_ID });
        prismaMock.sandbox.create.mockResolvedValue({
            id: SANDBOX_ID,
            e2bSandboxId: E2B_SANDBOX_ID,
            status: "RUNNING"
        });

        const response = await request(createApp())
            .post(`/sandbox/start/${PROJECT_ID}`);

        expect(response.status).toBe(201);
        expect(SandboxMock.create).toHaveBeenCalled();
        expect(prismaMock.sandbox.create).toHaveBeenCalledWith({
            data: {
                projectId: PROJECT_ID,
                userId: TEST_USER_ID,
                e2bSandboxId: E2B_SANDBOX_ID,
                status: "RUNNING",
                lastActivateAt: expect.any(Date)
            }
        });
        expect(response.body.sandbox).toEqual({
            id: SANDBOX_ID,
            sandboxId: E2B_SANDBOX_ID,
            status: "RUNNING"
        })
    });

    it("returns 404 when starting a sandbox for a missing project", async() => {
        prismaMock.project.findUnique.mockResolvedValue(null);

        const response = await request(createApp())
            .post(`/sandbox/start/${PROJECT_ID}`);

        expect(response.status).toBe(404);
        expect(SandboxMock.create).not.toHaveBeenCalled()
    });

    it("returns 403 when the project already has a sandbox", async () => {
        prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
        prismaMock.sandbox.findUnique.mockResolvedValue({
            id: SANDBOX_ID
        });

        const response = await request(createApp())
            .post(`/sandbox/start/${PROJECT_ID}`);

        expect(response.status).toBe(403)
        expect(SandboxMock.create).not.toHaveBeenCalled();
    });

    it("gets a sandbox", async () => {
        prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
        prismaMock.sandbox.findFirst.mockResolvedValue({ id: SANDBOX_ID, status: "RUNNING" });

        const response = await request(createApp()).get(`/sandbox/${PROJECT_ID}`);

        expect(response.status).toBe(200);
        expect(response.body.sandbox).toEqual({
            id: SANDBOX_ID,
            status: "RUNNING"
        });
        expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
            where: { id: PROJECT_ID, userId: TEST_USER_ID }
        });
        expect(prismaMock.sandbox.findFirst).toHaveBeenCalledWith({
            where: { projectId: PROJECT_ID, userId: TEST_USER_ID }
        });
    });

    it("pause a sandbox", async () => {
        prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
        prismaMock.sandbox.findUnique.mockResolvedValue({ id: SANDBOX_ID, e2bSandboxId: E2B_SANDBOX_ID });
        SandboxMock.getInfo.mockResolvedValue({ status: "PAUSED" });
        prismaMock.sandbox.update.mockResolvedValue({ status: "PAUSED" });

        const response = await request(createApp())
            .post(`/sandbox/${PROJECT_ID}/pause`);

        expect(response.status).toBe(200);
        expect(SandboxMock.pause).toHaveBeenCalledWith(E2B_SANDBOX_ID);
        expect(prismaMock.sandbox.update).toHaveBeenCalledWith({
            where: { id: SANDBOX_ID },
            data: { status: "PAUSED" }
        });
    });

    it("delete a sandbox", async() => {
        prismaMock.project.findUnique.mockResolvedValue({ id: PROJECT_ID });
        prismaMock.sandbox.findUnique.mockResolvedValue({
            id: SANDBOX_ID,
            e2bSandboxId: E2B_SANDBOX_ID
        });
        SandboxMock.getInfo.mockResolvedValue({
            sandboxId: E2B_SANDBOX_ID
        });
        prismaMock.sandbox.delete.mockResolvedValue({});

        const response = await request(createApp())
            .delete(`/sandbox/${PROJECT_ID}`);

        expect(response.status).toBe(200);
        expect(SandboxMock.kill).toHaveBeenCalledWith(E2B_SANDBOX_ID);
        expect(prismaMock.sandbox.delete).toHaveBeenCalledWith({
            where: { id: SANDBOX_ID }
        })
    })
})