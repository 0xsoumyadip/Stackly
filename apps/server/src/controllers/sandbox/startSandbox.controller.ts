import type { Request, Response } from "express";
import { prisma } from "database";
import { sandboxSchema } from "validation";
import { Sandbox } from "e2b";

export const startSandbox = async(req: Request, res: Response) => {
    try {

        const {projectId} = req.params;
        const userId = req.user.id;

        if(typeof projectId !== "string") {
            return res.status(400).json({
                success: false,
                message: "INVALID PROJECT ID!!"
            })
        }
        console.log(projectId);
        const parsedData = sandboxSchema.safeParse({projectId});

        if(!parsedData.success) {
            return res.status(400).json({
                success: false,
                message: parsedData.error
            })
        }

        const existProject = await prisma.project.findUnique ({
            where: {
                id: projectId,
                userId
            }
        });

        if(!existProject) {
            return res.status(404).json({
                success: false,
                message: "THIS PROJECT DOES NOT EXIST!!"
            })
        }

        const existSandbox = await prisma.sandbox.findUnique({
            where: {
                userId_projectId: {
                    projectId: parsedData.data.projectId,
                    userId
                }
            }
        });

        if(existSandbox){
            return res.status(403).json({
                success: false,
                message: "A SANDBOX IS ALREADY IN USE WITH THIS PROJECT!!"
            })
        }

        const sandbox = await Sandbox.create();

        const response = await prisma.sandbox.create({
            data: {
                projectId: existProject.id,
                userId,
                e2bSandboxId: sandbox.sandboxId,
                status: "RUNNING",
                lastActivateAt: new Date()
            }
        });

        return res.status(201).json({
            success: true,
            message: "Sandbox created successfully",
            sandbox: {
                id: response.id,
                sandboxId: response.e2bSandboxId,
                status: response.status
            }
        });
        
    } catch (error) {
        console.error("Start a sandbox error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}