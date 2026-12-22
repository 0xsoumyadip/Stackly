import { prisma } from "database";
import type { IncomingMessage } from "node:http";

export async function validateProject(req: IncomingMessage, userId: string) {
  const url = new URL(req.url!, `http://${req.headers.host}`);

  const projectId = url.pathname.split("/").filter(Boolean).pop();

  const project = await prisma.project.findUnique({
    where: {
      id: projectId,
      userId,
    },
  });

  return project;
}
