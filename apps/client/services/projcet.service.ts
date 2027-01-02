import { http } from "@/lib/http-client.ts";
import { CreateProjectInput } from "@/types/project.type";

export const projectService = {
    getProject: async(projectId: string) => {
        const { data } = await http.get(`/projects/${projectId}`);
        return data;
    },

    createProject: async(payload: CreateProjectInput) => {
        const { data } = await http.post("/projects", payload);
        return data;
    }
}