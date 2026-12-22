import { WebSocket, WebSocketServer } from "ws";
import type { IncomingMessage, Server } from "node:http";
import { auth } from "auth";
import { validateProject } from "./src/validateProject";
import { handleTerminalConnection } from "./src/modules/terminal.connection";

const wss = new WebSocketServer({ noServer: true });

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

wss.on(
  "connection",
  (
    ws: WebSocket,
    req: IncomingMessage,
    session: Session,
    projectId: string | undefined,
  ) => {
    if (!projectId) {
      ws.close(4404, "Project not found.");
      return;
    }

    void handleTerminalConnection(ws, session, projectId);
  },
);

export function terminalConnection(server: Server) {
    server.on("upgrade", async(req, socket, head) => {
        try {
            const session = await auth.api.getSession({
                headers: req.headers
            });

            if(!session) {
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

           wss.handleUpgrade(req, socket, head, (ws) => {
            wss.emit("connection", ws, req, session, project.id);
           });
        } catch (error) {
            socket.write(
                "HTTP/1.1 500 Internal Server Error\r\n\r\n"
            );
            socket.destroy();
        }
    })
}