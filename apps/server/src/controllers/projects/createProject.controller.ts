import { prisma } from "database";
import type { Request, Response } from "express";
import { projectSchema } from "validation";

export const createProject = async (req: Request, res: Response) => {
    try {

        const userId = req.user.id;
        const { name, language } = req.body;
        const parsedData = projectSchema.safeParse({userId, name, language});

        if(!parsedData.success) {
            return res.status(400).json({
                success: false,
                message: "INVALID CREDENTIALS!!"
            })
        }

        const project = await prisma.project.create({
            data: {
                userId: parsedData.data.userId,
                name: parsedData.data.name,
                language: parsedData.data.language
            }
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            id: project.id
        })
        
    } catch (error) {
        console.error("Create project error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
} 