import type { Request, Response } from "express";
import { prisma } from "database";
import { Sandbox } from "e2b";

export const deleteSandbox = async(req: Request, res: Response) => {
    try {

        const { projectId } = req.params;
        const userId = req.user.id;

        if(typeof projectId !== "string") {
            return res.status(400).json({
                success: false,
                message: "INVALID PROJECT ID!!"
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
                message: "NO PROJECT FOUND!!"
            })
        }

        const sandbox = await prisma.sandbox.findUnique({
            where: {
                userId_projectId: {
                    projectId: existProject.id,
                    userId
                }
            }
        });

        if(!sandbox) {
            return res.status(404).json({
                success: false,
                message: "SANDBOX OF THIS PROJECT WAS TERMINATED!!"
            })
        }
        
        const sandboxInfo = await Sandbox.getInfo(sandbox.e2bSandboxId);
        
        if(!sandboxInfo){
            return res.status(500).json({
                success: false,
                message: "E2B SANDBOX WAS KILLED!!"
            })
        }

        await Sandbox.kill(sandbox.e2bSandboxId);

        await prisma.sandbox.delete({
            where: {
                id: sandbox.id
            }
        });

        return res.status(200).json({
            success: true,
            message: "Sandbox is deleted successfully"
        })
        
    } catch (error) {
        console.error("Delete sandbox error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}