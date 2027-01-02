export interface FileResponse {
    id: string;
    projectId: string;
    name: string;
    content: string;
    parentId: string | null;
    path: string;
}

export interface UpdateFile {
    projectId: string;
    fileId: string;
    content: string;
}

export interface CreateFileInput {
  projectId: string;
  name: string;
  parentId: string | null;
  content?: string;
  path: string
}