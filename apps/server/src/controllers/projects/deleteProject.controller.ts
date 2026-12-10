import { prisma } from "database";
import type { Request, Response } from "express";

export const deleteProject = async(req: Request, res: Response) => {
    try {

        const userId = req.user.id;
        const { projectId } = req.params;

        if(typeof projectId !== "string") {
            return res.status(400).json({
                success: false,
                message: "WRONG TYPE OF ID!!"
            })
        }

        const project = await prisma.project.findUnique({
            where: {
                id: projectId,
                userId
            }
        });

        if(!project) {
            return res.status(404).json({
                success: false,
                message: "NO SUCH FILE EXIST!!"
            })
        }

        await prisma.project.delete({
            where: {
                id: project.id
            }
        });

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        })
        
    } catch (error) {
        console.error("Delete project error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}