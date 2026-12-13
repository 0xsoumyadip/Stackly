import type { Request, Response } from "express";
import { prisma } from "database";
import { fileSchema } from "validation";

export const createFile = async(req: Request, res: Response) => {
    try {
        
        const parsedData = fileSchema.safeParse(req.body);

        if(!parsedData.success) {
            return res.status(400).json({
                success: false,
                message: "INVALID CREDENTIALS!!"
            })
        }

        const newFile = await prisma.file.create({
           data: {
            projectId: parsedData.data.projectId,
            parentId: parsedData.data.projectId,
            name: parsedData.data.name,
            path: parsedData.data.path,
            content: parsedData.data.content,
           }
        })

        return res.status(201).json({
            success: true,
            message: "File created successfully",
            id: newFile.id
        })

    } catch (error) {
        console.error("Create file error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}