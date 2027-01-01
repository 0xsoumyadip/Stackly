import { WebSocket, WebSocketServer } from "ws";
import type { IncomingMessage, Server } from "node:http";
import { auth } from "auth";
import { validateProject } from "./src/validateProject";
import { handleTerminalConnection } from "./src/modules/terminal.connection";
import { prisma } from "database";

const wss = new WebSocketServer({ noServer: true });

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

wss.on(
  "connection",
  (
    ws: WebSocket,
    e2bSandboxId: string | undefined,
  ) => {
    if (!e2bSandboxId) {
      ws.close(4404, "Project not found.");
      return;
    }

    void handleTerminalConnection(ws, e2bSandboxId);
  },
);

export function terminalConnection(server: Server) {
  server.on("upgrade", async (req, socket, head) => {
    try {
      const session = await auth.api.getSession({
        headers: req.headers,
      });

      if (!session) {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
        return;
      }

      const project = await validateProject(req, session.user.id);

      if (!project) {
        socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
        socket.destroy();
        return;
      }

      const sandbox = await prisma.sandbox.findFirst({
        where: {
          projectId: project.id,
          userId: session.user.id,
        },
      });

      if (!sandbox) {
        socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
        socket.destroy();
        return;
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req, session, sandbox.e2bSandboxId);
      });
    } catch (error) {
      socket.write("HTTP/1.1 500 Internal Server Error\r\n\r\n");
      socket.destroy();
    }
  });
}
