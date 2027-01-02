export interface FileSystemItem {
    id: string;
    name: string;
    path: string;
    parentId: string | null;
    type: FileSystemItemType
}

export interface EditorFile extends FileSystemItem {
   type: FileSystemItemType.FILE
    content: string;
}

export interface EditorFolder extends FileSystemItem {
  type: FileSystemItemType.FOLDER;
  children?: FileSystemItem[];
}

export interface EditorTab {
    fileId: string;
    name: string;
    path: string;
    isDirty: boolean;
}

export interface EditorState {
    tabs: EditorTab[];
    activeFileId: string | null;
}

export interface CreateFileInput {
    name: string;
    parentId: string | null;
}

export enum FileSystemItemType {
    FILE = "FILE",
    FOLDER = "FOLDER"
}

export interface CreateFileSystemItemInput {
  name: string;
  parentId: string | null;
  type: FileSystemItemType;
}