import type WebSocket from "ws";
import type { Session } from "../..";
import { prisma } from "database";
import { Sandbox } from "e2b";

export async function handleTerminalConnection(
  ws: WebSocket,
  session: Session,
  projectId: string,
) {
  try {
    const sandbox = await prisma.sandbox.findFirst({
      where: {
        projectId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!sandbox) {
      ws.close(4404, "Sandbox not found.");
      return;
    }

    const sandboxInfo = await Sandbox.connect(sandbox.e2bSandboxId);

    const terminal = await sandboxInfo.pty.create({
      cols: 80,
      rows: 24,
      cwd: "/home/user",
      onData: (data) => {
        ws.send(data);
      },
    });

    ws.on("message", async (message) => {
      const payload = JSON.parse(message.toString());

      if (payload.type === "input") {
        await sandboxInfo.pty.sendInput(
          terminal.pid,
          new TextEncoder().encode(payload.data),
        );
      }

      if (payload.type === "exit") {
        await sandboxInfo.pty.kill(terminal.pid);
        ws.close(1000, "Terminal exited.");
      }
    });

    ws.on("close", () => {
      void sandboxInfo.pty.kill(terminal.pid).catch((error) => {
        console.error("Terminal cleanup error: ", error);
      });
    });
  } catch (error) {
    console.error("Terminal connection error: ", error);
    if (ws.readyState === ws.OPEN) {
      ws.close(1011, "Websocket connetion failed.");
    }
  }
}
