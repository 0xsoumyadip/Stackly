import type { Request, Response } from "express";
import { prisma } from "database";

export const deleteFile = async (req: Request, res: Response) => {
  try {
    const { fileId } = req.params;

    if (typeof fileId !== "string") {
      return res.status(400).json({
        success: false,
        message: "INVALID FILE ID!!",
      });
    }

    const existFile = await prisma.file.findUnique({
      where: {
        id: fileId,
      },
    });

    if (!existFile) {
      return res.status(404).json({
        success: false,
        message: "NO FILE FOUND!!",
      });
    }

    await prisma.file.delete({
      where: {
        id: existFile.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "File is deleted successfully",
    });
  } catch (error) {
    console.error("Delete file error: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
