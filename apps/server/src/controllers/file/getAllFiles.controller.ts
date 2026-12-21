import type { Request, Response } from "express";
import { prisma } from "database";

export const getAllFiles = async(req: Request, res: Response) => {
    try {

        const {projectId} = req.params;

        if(typeof projectId !== "string") {
            return res.status(400).json({
                success: false,
                message: "INVALID PROJECT ID!!"
            })
        }

        const files = await prisma.file.findMany({
            where: {
                projectId,
                project: {
                    userId: req.user.id
                }
            }
        });

        if(!files || files.length === 0) {
            return res.status(404).json({
                success: false,
                message: "NO FILES FOUND!!"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Files are fetched successfully",
            files

        });
        
    } catch (error) {
        console.error("Get all files error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}