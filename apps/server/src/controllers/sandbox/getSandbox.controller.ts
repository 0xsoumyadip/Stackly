import type { Request, Response } from "express";
import { prisma } from "database";

export const getSandbox = async (req: Request, res: Response) => {
    try {

        const { sandboxId } = req.params;
        const userId = req.user.id;

        if(typeof sandboxId !== "string"){
            return res.status(400).json({
                success: false,
                message: "INVALID SANDBOX ID!!"
            })
        }

        const exitSandbox = await prisma.sandbox.findUnique({
            where: {
                id: sandboxId,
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