import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const { signUp, signIn, useSession } = authClient;

export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];