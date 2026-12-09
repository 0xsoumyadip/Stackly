import type { Request, Response } from "express";
import { signUpUserSchema } from "validation";
import { prisma } from "database";

export const signUp = async(req: Request, res: Response) => {
    try {
        
        const parsedData = signUpUserSchema.safeParse(req.body);

        if(!parsedData.success){
            return res.status(400).json({
                status: false,
                message: "Invalid credentials"
            });
        }

        const { username, email, password } = parsedData.data;

        const response = await prisma.user.create({
            data: {
                username,
                email,
                password
            }
        });

        return res.status(201).json({
            status: true,
            message: "Signed up successfully.",
            userId: response.id
        })

    } catch (error) {
        console.error("Sign up error: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        })
    }
}