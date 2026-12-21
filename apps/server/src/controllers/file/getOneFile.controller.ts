import type { Request, Response } from "express";
import { prisma } from "database";
import { file } from "bun";

export const getOneFile = async (req: Request, res: Response) => {
  try {
    const { fileId, projectId } = req.params;

    if (typeof fileId !== "string") {
      return res.status(400).json({
        success: false,
        message: "INVALID FILE ID!!",
      });
    }

    if(typeof projectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "INVALID PROJECT ID!!"
      })
    }

    const file = await prisma.file.findUnique({
      where: {
        id: fileId,
        projectId,
        project: {
          userId: req.user.id
        }
      },
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "NO FILE FOUND!!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "File is fetched successfully",
      id: file.id,
    });
  } catch (error) {
    console.error("Get one file error: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
