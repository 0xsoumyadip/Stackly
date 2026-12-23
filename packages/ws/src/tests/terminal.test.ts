import { createServer, type Server } from "node:http";
import { WebSocket } from "ws";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { terminalConnection } from "../..";
import { handleTerminalConnection } from "../modules/terminal.connection";

const { getSession, prismaMock, SandboxMock } = vi.hoisted(() => ({
    getSession: vi.fn(),
    prismaMock: {
        sandbox: {
            findFirst: vi.fn()
        },
        project: {
            findUnique: vi.fn()
        }
    },
    SandboxMock: {
        connect: vi.fn()
    }
}));

vi.mock("auth", () => ({
    auth: {
        api: {
            getSession
        }
    },
    fromNodeHeaders: (headers: unknown) => headers
}));

vi.mock("database", () => ({
    prisma: prismaMock
}));

vi.mock("e2b", () => ({
    Sandbox: SandboxMock
}));

const TEST_USER_ID = "5c2f0d8e-1a4b-4c6d-9e8f-0a1b2c3d4e5f";
const PROJECT_ID = "8a7b6c5d-4e3f-4a2b-8c1d-0e9f8a7b6c5d";
const SANDBOX_ID = "d3e4f5a6-b7c8-4d9e-8f0a-1b2c3d4e5f6a";
const E2B_SANDBOX_ID = "e2b-test-sandbox-123";

let server: Server;
let port: number;
let clients: WebSocket[] = [];

let triggerOutput : ((data: Uint8Array) => void) | undefined;

const ptyMock = {
    create: vi.fn(
        async (options: {onData: (data: Uint8Array) => void}) => {
            triggerOutput = options.onData;
            return { pid: 123 };
        }
    ),
    sendInput: vi.fn(async (_pid: number, _input: Uint8Array) => {}),
    kill: vi.fn(async(_pid: number) => true)
}

beforeAll(async() => {
    server = createServer();
    terminalConnection(server);

    await new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();
    if(!address || typeof address === "string") {
        throw new Error("Could not determine test server port");
    }

    port = address.port;
});

afterEach(() => {
    for ( const client of clients.splice(0)) {
        client.terminate();
    }
    server.closeAllConnections();
})

afterAll(async() => {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
    });
})

function connect(path = `/terminal/${PROJECT_ID}`) {
    const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
    clients.push(ws);
    return ws;
}

function waitForOpen(ws: WebSocket) {
    return new Promise<void>((resolve, reject) => {
        ws.once("open", () => resolve());
        ws.once("error", reject);
    });
}

beforeEach(() => {
    vi.resetAllMocks();
    triggerOutput = undefined;

    getSession.mockResolvedValue({
        user: { id: TEST_USER_ID },
        session: { id: "test-session" },
    });

    prismaMock.sandbox.findFirst.mockResolvedValue({
        id: SANDBOX_ID,
        e2bSandboxId: E2B_SANDBOX_ID
    });
    prismaMock.project.findUnique.mockResolvedValue({
        id: PROJECT_ID
    });

    SandboxMock.connect.mockResolvedValue({
        pty: ptyMock
    });
});

function expectUpgradeStatus(url: string): Promise<number> {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(url);
        clients.push(ws);

        let settled = false;

        const finish = (fn: () => void) => {
            if(settled) return;
            settled = true;
            fn();
            ws.terminate();
        }

        ws.once("unexpected-response", (_req, res) => {
            finish(() => resolve(res.statusCode ?? 0));
        });

        ws.once("open", () => {
            finish(() => reject(
                new Error("Expected upgrade to fail, but it succeeded")
            ));
        });

        ws.on("error", (error) => {
            if(!settled) {
                finish(() => reject(error));
            }
        })
    })
}

describe("upgrade authentication and validation", () => {
    const url = `/terminal/${PROJECT_ID}`;

    it("rejects unauthenticated upgrades with 401", async() => {
        getSession.mockResolvedValue(null);

        await expect(
            expectUpgradeStatus(`ws://127.0.0.1:${port}${url}`)
        ).resolves.toBe(401);

        expect(prismaMock.project.findUnique).not.toHaveBeenCalled();
        expect(prismaMock.sandbox.findFirst).not.toHaveBeenCalled();
    });

    it("rejects upgrades for unknown projects with 404", async() => {
        prismaMock.project.findUnique.mockResolvedValue(null);

        await expect(
            expectUpgradeStatus(`ws://127.0.0.1:${port}${url}`)
        ).resolves.toBe(404);

        expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
            where: {
                id: PROJECT_ID,
                userId: TEST_USER_ID
            }
        });
        expect(prismaMock.sandbox.findFirst).not.toHaveBeenCalled();
    });

    it("returns 500 when session lookup fails", async() => {
        getSession.mockRejectedValue(new Error("auth unavailable"));

        await expect(
            expectUpgradeStatus(`ws://127.0.0.1:${port}${url}`)
        ).resolves.toBe(500);

        expect(prismaMock.project.findUnique).not.toHaveBeenCalled();
    });
});

it("opens a Websocket and creates a terminal", async() => {
    const ws = connect();

    await waitForOpen(ws);

    await vi.waitFor(() => {
        expect(prismaMock.sandbox.findFirst).toHaveBeenCalledWith({
            where: {
                projectId: PROJECT_ID,
                project: {
                    userId: TEST_USER_ID
                }
            }
        });
    });

    await vi.waitFor(() => {
        expect(ptyMock.create).toHaveBeenCalledWith({
            cols: 80,
            rows: 24,
            cwd: "/home/user",
            onData: expect.any(Function)
        })
    });
});

it("forwards PTY outputs to the Websocket client", async() => {
    const ws = connect();
    await waitForOpen(ws);

    await vi.waitFor(() => {
        expect(ptyMock.create).toHaveBeenCalled();
    });

    const outputMessage = new Promise<string>((resolve) => {
        ws.once("message", (raw) => {
            const parsed = JSON.parse(raw.toString());
            resolve(parsed.data);
        });
    });

    triggerOutput?.(new TextEncoder().encode("hello"));

    await expect(outputMessage).resolves.toBe("hello");
});

it("sends client input to the PTY", async() => {
    const ws = connect();
    await waitForOpen(ws);

    await vi.waitFor(() => {
        expect(ptyMock.create).toHaveBeenCalled();
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    ws.send(JSON.stringify({ type: "input", data: "ls\n"}));

    await vi.waitFor(() => {
        expect(ptyMock.sendInput).toHaveBeenCalledWith(
            123,
            expect.any(Uint8Array)
        );
    });

    const [ pid, input ] = ptyMock.sendInput.mock.calls[0]!;
    expect(pid).toBe(123);
    expect(new TextDecoder().decode(input)).toBe("ls\n");
});

it("kills the PTY and closes when the client sends exit", async() => {
    const ws = connect();
    await waitForOpen(ws);

    await vi.waitFor(() => {
        expect(ptyMock.create).toHaveBeenCalled();
    })

    await new Promise((resolve) => setTimeout(resolve, 0));

    const closed = new Promise<{code: number, reason: string}>((resolve) => {
        ws.once("close", (code, reason) => {
            resolve({ code, reason: reason.toString()});
        })
    });

    ws.send(JSON.stringify({ type: "exit" }));

    await expect(closed).resolves.toEqual({
        code: 1000,
        reason: "Terminal exited."
    });

    expect(ptyMock.kill).toHaveBeenCalledWith(123);
});

it("kills the PTY when the client disconnects", async() => {
    const ws = connect();
    await waitForOpen(ws);

    await vi.waitFor(() => {
        expect(ptyMock.create).toHaveBeenCalled();
    })

    ws.close();

    await vi.waitFor(() => {
        expect(ptyMock.kill).toHaveBeenCalledWith(123);
    })
});

it("closes with 4404 when no sandbox exists", async () => {
    prismaMock.sandbox.findFirst.mockResolvedValue(null);

    const ws = {
        readyState: 1,
        OPEN: 1,
        close: vi.fn(),
        send: vi.fn(),
        on: vi.fn(),
    };

    await handleTerminalConnection(
        ws as unknown as WebSocket,
        {
            user: { id: TEST_USER_ID },
            session: { id: "test-session" }
        } as never,
        PROJECT_ID
    );

    expect(ws.close).toHaveBeenCalledWith(4404, "Sandbox not found.");
    expect(SandboxMock.connect).not.toHaveBeenCalled();
})