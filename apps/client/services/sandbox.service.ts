import { http } from "@/lib/http-client";
import axios from "axios";

export const sandboxService = {
    getSandbox: async(projectId: string) => {
        const { data } = await http.get(`/sandbox/${projectId}`);
        return data;
    },

    startSandbox: async(projectId: string) => {
        console.log(projectId);
        const { data } = await http.post(`/sandbox/start/${projectId}`);
        return data;
    }
}