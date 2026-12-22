import type { Request, Response } from "express";
import { prisma } from "database";
import { fileSchema } from "validation";

export const createFile = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;

    if (typeof projectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "INVALID PROJECT ID!!",
      });
    }

    const { name, content, parentId, type, path } = req.body;
    const parsedData = fileSchema.safeParse({
      name,
      content,
      parentId,
      type,
      path,
      projectId,
    });

    if (!parsedData.success) {
      return res.status(400).json({
        success: false,
        message: "INVALID CREDENTIALS!!",
      });
    }

    const project = await prisma.project.findUnique({
      where: {
        id: parsedData.data.projectId,
        userId: req.user.id,
      },
    });

    if (!project) {
      return res.status(400).json({
        success: false,
        message: "NO PROJECT FOUND!!",
      });
    }

    if (parsedData.data.parentId) {
      const parent = await prisma.file.findFirst({
        where: {
          id: parsedData.data.parentId,
          projectId: project.id,
          type: "FOLDER",
        },
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "NO PARENT EXISTS!!",
        });
      }
    }

    const newFile = await prisma.file.create({
      data: {
        projectId: parsedData.data.projectId,
        parentId: parsedData.data.parentId
          ? parsedData.data.parentId
          : project.id,
        name: parsedData.data.name,
        content:
          parsedData.data.type === "FILE"
            ? (parsedData.data.content ?? "")
            : null,
        path: parsedData.data.path,
        type: parsedData.data.type,
      },
    });

    return res.status(201).json({
      success: true,
      message: "File created successfully",
      id: newFile.id,
    });
  } catch (error) {
    console.error("Create file error: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
