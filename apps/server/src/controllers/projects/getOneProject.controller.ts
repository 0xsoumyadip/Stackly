import { prisma } from "database";
import type { Request, Response } from "express";

export const getOneProject = async (req: Request, res: Response ) => {
    try {

        const {projectId} = req.params;
        const userId = req.user.id;

        if(typeof projectId !== "string") {
            return res.status(400).json({
                success: false,
                message: "INVALID CREDENTIALS!!"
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
                message: "PROJECT NOT FOUND!!"
            })
        };

        return res.status(200).json({
            success: true,
            message: "Project is fetched successfully.",
            project
        })
        
    } catch (error) {
        console.error("Get one project error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}