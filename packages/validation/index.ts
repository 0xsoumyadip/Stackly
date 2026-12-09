import { z } from "zod";
import { SandboxStatus, TerminalStatus } from "database";

export const signUpUserSchema = z.object({
    username: z.string().trim(),
    email: z.string().email("Please enter a valid email.").trim(),
    password: z.string().optional()
});

export const signInUserSchema = z.object({
    email: z.string().email("Please enter a valid email.").trim(),
    password: z.string().optional()
});

export const sandboxSchema = z.object({
    userId: z.string().uuid("Please enter a valid user id"),
    projectId: z.string().uuid("Please enter a valid project id"),
    status: z.enum(SandboxStatus),
});

export const projectSchema = z.object({
    userId: z.string().uuid("Please enter a valid user id."),
    name: z.string().trim(),
    language: z.string()
});

export const terminalSchema = z.object({
    sandboxId: z.string().uuid("please enter a valid sandbox id."),
    userId: z.string().uuid("Please enter a valid user id."),
    status: z.enum(TerminalStatus)
});

export const fileSchema = z.object({
    projectId: z.string().uuid("Please enter a valid project id."),
    parentId: z.string().uuid("Please enter a valid parent id."),
    name: z.string().trim(),
    path: z.string().trim(),
    content: z.string()
});