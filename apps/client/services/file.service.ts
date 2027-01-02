import { http } from "@/lib/http-client";
import type { CreateFileInput, FileResponse, UpdateFile } from "@/types/file.type";

export const fileService = {
  getAllFiles: async (projectId: string) => {
    const { data } = await http.get(`/project/${projectId}/files`);
    return { data };
  },

  getOneFile: async (projectId: string, fileId: string) => {
    const { data } = await http.get(`/project/${projectId}/files/${fileId}`);
    return { data };
  },

  createFile: async ({
    projectId,
    name,
    parentId,
    content = "",
    path,
  }: CreateFileInput): Promise<FileResponse> => {
    const { data } = await http.post(`/projects/${projectId}/files`, {
      name,
      parentId,
      content,
      path,
    });

    return data;
  },

  updateFile: async({projectId, fileId, content}: UpdateFile) => {
    const { data } = await http.put(`/project/${projectId}/files/${fileId}`, content);
    return data;
  }
};
