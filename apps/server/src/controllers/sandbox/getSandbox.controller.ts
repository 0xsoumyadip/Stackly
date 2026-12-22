import type { Request, Response } from "express";
import { prisma } from "database";

export const getSandbox = async (req: Request, res: Response) => {
    try {

        const { projectId } = req.params;
        const userId = req.user.id;

        if(typeof projectId !== "string"){
            return res.status(400).json({
                success: false,
                message: "INVALID SANDBOX ID!!"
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
                message: "NO PROJECT FOUND!!"
            })
        }

        const exitSandbox = await prisma.sandbox.findFirst({
            where: {
               projectId: project.id,
               userId
            }
        });

        if(!exitSandbox) {
            return res.status(404).json({
                success: false,
                message: "NO SANDBOX EXIST!!"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Sandbox is fetched successfully",
            sandbox: {
                id: exitSandbox.id,
                status: exitSandbox.status
            }
        })
        
    } catch (error) {
        console.error("Get sandbox error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}