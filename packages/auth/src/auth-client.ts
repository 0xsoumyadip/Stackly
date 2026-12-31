import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    baseURL: process.env.WEB_URL
});

export const { signUp, signIn, useSession } = authClient;

export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];