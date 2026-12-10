import { prisma } from "database";
import type { Request, Response } from "express";

export const getAllProjects = async(req: Request, res: Response) => {
    try {

        const userId = req.user.id;

        const projects = await prisma.project.findMany({
            where: {
                userId
            }
        });

        if(!projects || projects.length === 0) {
            return res.status(404).json({
                success: false,
                message: "NO PROJECTS FOUND!!"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Projects are fetched successfully",
            projects
        });
        
    } catch (error) {
        console.error("Get all projects error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}