import { prisma } from "database";
import type { Request, Response } from "express";

export const updateProject = async(req: Request, res: Response) => {
    try {

        const {projectId} = req.params;
        const { newName, newLanguage } = req.body;
        const userId = req.user.id;

        if(typeof projectId !== "string"){
            return res.status(400).json({
                success: false,
                message: "WRONG TYPEOF ID!!"
            })
        }

        const existProject = await prisma.project.findUnique({
            where: {
                id: projectId,
                userId
            }
        });

        if(!existProject) {
            return res.status(404).json({
                success: false,
                message: "PROJECT NOT FOUND!!"
            })
        }

        await prisma.project.update({
            where: {
                id: existProject.id
            },
            data: {
                name: newName,
                language: newLanguage
            }
        });

        return res.status(200).json({
            success: true,
            message: "Project updated successfully."
        })
        
    } catch (error) {
        console.error("Update project error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}