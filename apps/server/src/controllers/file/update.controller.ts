import type { Request, Response } from "express";
import { prisma } from "database";
import { updateFileSchema } from "validation";

export const updateFile = async (req: Request, res: Response) => {
  try {
    const { fileId, projectId } = req.params;
    const { newName, newContent, newPath } = req.body;

    if (typeof fileId !== "string") {
      return res.status(400).json({
        success: false,
        message: "INVALID FILE ID!!",
      });
    } 

    if(typeof projectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "IVALID PROJECT ID!!"
      })
    }

    const parsedData = updateFileSchema.safeParse({
      projectId,
      name: newName,
      content: newContent,
      path: newPath,
    });

    if(!parsedData.success){
      return res.status(400).json({
        success: false,
        message: "IVALID CREDENTIALS"
      })
    }

    const existFile = await prisma.file.findUnique({
      where: {
        id: fileId,
        projectId: parsedData.data.projectId,
        project: {
          userId: req.user.id
        }
      },
    });

    if (!existFile) {
      return res.status(404).json({
        success: false,
        message: "NO FILE FOUND!!",
      });
    }

    await prisma.file.update({
      where: {
        id: existFile.id,
      },
      data: {
        name: parsedData.data.name,
        content: parsedData.data.content,
        path: parsedData.data.path,
      },
    });

    return res.status(200).json({
      success: true,
      message: "File updated successfully",
    });
  } catch (error) {
    console.error("Update file error: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
