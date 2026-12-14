import type { Request, Response } from "express";
import { prisma } from "database";
import { Sandbox } from "e2b";

export const pauseSandbox = async (req: Request, res: Response) => {
    try {

        const { projectId } = req.params;
        const userId = req.user.id;

        if(typeof projectId !== "string"){
            return res.status(400).json({
                success: false,
                message: "INVALID PROJECT ID"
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
                    userId,
                    projectId
                }
            }
        });

        if(!sandbox) {
            return res.status(404).json({
                success: false,
                message: "NO SANDBOX FOUND!!"
            })
        }

        const sandboxInfo = await Sandbox.getInfo(sandbox.e2bSandboxId);
        console.log(sandboxInfo);

        if(!sandboxInfo){
            return res.status(500).json({
                success: false,
                message: "SANDBOX IS TERMINATED!!"
            })
        }

        await Sandbox.pause(sandbox.e2bSandboxId);

        const updateSandbox = await prisma.sandbox.update({
            where: {
                id: sandbox.id
            }, 
            data: {
                status: "PAUSED"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Sandbox is paused successfully",
            sandbox: {
                status: updateSandbox.status
            }
        })
        
    } catch (error) {
        console.error("Pause a sandbox error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}