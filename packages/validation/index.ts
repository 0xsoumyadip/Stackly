import { z } from "zod";
import { SandboxStatus, TerminalStatus, FileType } from "database";

export const sandboxSchema = z.object({
    projectId: z.string().uuid("Please enter a valid project id"),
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
    parentId: z.string().uuid("Please enter a valid parent id.").nullable(),
    name: z.string().trim(),
    path: z.string().trim(),
    content: z.string().optional(),
    type: z.enum(FileType).optional()
});

export const updateFileSchema = z.object({
    projectId: z.string().uuid("Please enter a valid project id."),
    name: z.string().trim().optional(),
    path: z.string().trim().optional(),
    content: z.string().optional(),
});