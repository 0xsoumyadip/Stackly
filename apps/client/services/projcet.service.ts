import { http } from "@/lib/http-client.ts";
import { CreateProjectInput } from "@/types/project";

export const projectService = {
    getProject: async() => {
        const { data } = await http.get("/projects");
        return data;
    },

    createProject: async(payload: CreateProjectInput) => {
        const { data } = await http.post("/projects", payload);
        return data;
    }
}