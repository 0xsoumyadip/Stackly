import type { Request, Response } from "express";
import { signInUserSchema } from "validation";
import { auth } from "auth";
import { prisma } from "database";

export const signIn = async(req: Request, res: Response) => {
    try {

        const parsedData = signInUserSchema.safeParse(req.body);

        if(!parsedData.success) {
            return res.status(400).json({
                status: false,
                message: "Invalid Credentials"
            })
        }

        const { email, password } = parsedData.data;

        const existingUser = await prisma.user.findFirst({
            where: {
                email
            }
        });

        if(!existingUser) {
            return res.status(404).json({
                status: false,
                message: "Sign up first"
            })
        }

        await auth.api.signInEmail({
            body: {
                email,
                password: password || ""
            }
        });

        return res.status(201).json({
            status: true,
            message: "Sign in successfully"
        })
        
    } catch (error) {
        console.log("Sign in error: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        })
    }
}