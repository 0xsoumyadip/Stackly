import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        "include": ["test/**/*.test.ts"],
        clearMocks: true,
        server: {
            deps:{
                inline: ["database", "validation", "auth"]
            }
        }
    }
});