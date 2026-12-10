import { auth, fromNodeHeaders } from "auth";
import type { Request, Response, NextFunction  } from "express";

export async function authentication (req: Request, res: Response, next: NextFunction) {
    try {
        
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if(!session) {
            return res.status(401).json({
                success: false,
                message: "UNAUTHORIZED ACCESS!!"
            })
        }

        req.user = session.user;
        req.session = session.session;

        next();

    } catch (error) {
        console.error("Authentication middleware error: ", error);
        next(error);
    }
}