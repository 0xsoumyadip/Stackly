import { describe, expect, it } from "vitest";
import { fileSchema, projectSchema, sandboxSchema, terminalSchema, updateFileSchema } from "..";
import { keyof, validate } from "zod";

const PROJECT_ID = "8a7b6c5d-4e3f-4a2b-8c1d-0e9f8a7b6c5d";
const SANDBOX_ID = "d3e4f5a6-b7c8-4d9e-8f0a-1b2c3d4e5f6a";
const TEST_USER_ID = "5c2f0d8e-1a4b-4c6d-9e8f-0a1b2c3d4e5f";

describe("sandbox schema validation", () => {
    it("should pass with the valid UUID", () => {
        const result = sandboxSchema.safeParse({
            projectId: PROJECT_ID
        });

        expect(result.success).toBe(true);
    });

    it("should fail whern the uuid is normal string", () => {
        const result = sandboxSchema.safeParse({
            projectId: "project_id"
        });

        expect(result.success).toBe(false);
    });

    it("should fail when the project id is missing", () => {
        const result = sandboxSchema.safeParse({});

        expect(result.success).toBe(false);
    });
});

describe("project schema validation", () => {
    const validData = {
        projectId: PROJECT_ID,
        name: "Demo",
        language: "typescript"
    }

    type ValidDataKeys = keyof typeof validData;

    it("should pass with the valid inputs", () => {
        const result = projectSchema.safeParse({
            userId: TEST_USER_ID,
            name: "Demo",
            language: "typescript"
        });

        expect(result.success).toBe(true);
    });

    it.each<ValidDataKeys>(["projectId", "name", "language"])("should fail when %s is missing", (field) => {
        const data = { ...validData };
        delete data[field];

        const result = projectSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
});

describe("terminal schema validation", () => {
    const validData = {
        sandboxId: SANDBOX_ID,
        userId: TEST_USER_ID,
        status: "CONNECTED"
    };

    type ValidDataType = keyof typeof validData;

    it.each(["CONNECTED", "DISCONNECTED"])("should accept when status: %s", (status) => {
        const result = terminalSchema.safeParse({
            ...validData, status
        });

        expect(result.success).toBe(true);
    });

    it.each(["", "active"])("should reject when status: %s", (status) =>{
        const result = terminalSchema.safeParse({
            ...validData, status
        });

        expect(result.success).toBe(false);
    });

    it("should fail when status is missing", () => {
        const { status, ...data } = validData;

        const result = terminalSchema.safeParse(data);

        expect(result.success).toBe(false);
    });

    it("should pass with the valid input", () => {
        const result = terminalSchema.safeParse(validData);

        expect(result.success).toBe(true);
    });

    it.each<ValidDataType>(["sandboxId", "userId", "status"])("should fail when %s is missing", (field) => {
        const data = { ... validData};
        delete data[field];

        const result = terminalSchema.safeParse(data);
        expect(result.success).toBe(false);
    });

    it.each(["sandboxId", "userId"])("should fail for invalid uuid", (field) => {
        const result = terminalSchema.safeParse({
            ...validData,
            [field]: "invalid-uuid"
        });

        expect(result.success).toBe(false);
    });
});

describe("file schema validation", () => {
    const validData = {
        projectId: PROJECT_ID,
        parentId: PROJECT_ID,
        name: "index.ts",
        content: "console.log('hi');",
        path: "/index.ts",
        type: "FILE"
    }

    type ValidDataType = keyof typeof validData;

    it("should pass with valid inputs", () => {
        const result = fileSchema.safeParse(validData);

        expect(result.success).toBe(true);
    });

    it.each<ValidDataType>(["projectId", "parentId", "name", "content", "path", "type"])("should fail when %s is missing", (field) => {
        const data = { ... validData};
        delete data[field];

        const result = fileSchema.safeParse({data});

        expect(result.success).toBe(false);
    });

    it.each(["", "active"])("should fail for invalid type", (type) => {
        const result = fileSchema.safeParse({
            ...validData, type
        });

        expect(result.success).toBe(false);
    });

    it("should fail when type is missing", () => {
        const { type, ...data} = validData;

        const result = fileSchema.safeParse(data);

        expect(result.success).toBe(false);
    });

    it.each(["projectId", "parentId"])("should fail for invalid uuid", (field) => {
        const result = fileSchema.safeParse({
            ...validData,
            [field]: "invalid-uuid"
        });

        expect(result.success).toBe(false)
    });

    it("should pass when parentId is null", () => {
        const result = fileSchema.safeParse({
            ...validData,
            parentId: null
        });

        expect(result.success).toBe(true);
    })
});

describe("update file schema validation", () => {
    const validData = {
        projectId: PROJECT_ID,
        name: "index.ts",
        content: "console.log('hi');",
        path: "/index.ts"
    }

    it("should pass with valid input data", () => {
        const result = updateFileSchema.safeParse(validData);
        expect(result.success).toBe(true);
    })

    it("should fail with invalid uuid", () => {
        const result = updateFileSchema.safeParse({
            ...validData,
            projectId: "invalid-uuid"
        });

        expect(result.success).toBe(false);
    })
})