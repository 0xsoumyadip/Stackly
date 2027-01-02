import type * as Monaco from "monaco-editor";
import { EditorFile, FileSystemItemType } from "@/types/editor.type";

export function getFileUri(
  monaco: typeof Monaco,
  filePath: string,
  projectId: string,
): Monaco.Uri {
  return monaco.Uri.from({
    scheme: FileSystemItemType.FILE,
    path: `/projects/${projectId}/${filePath}`,
  });
}

export function getModel(
  monaco: typeof Monaco,
  filePath: string,
  projectId: string,
): Monaco.editor.ITextModel | null {
  const uri = getFileUri(monaco, filePath, projectId);
  return monaco.editor.getModel(uri);
}

export function createModel(
  monaco: typeof Monaco,
  projectId: string,
  file: EditorFile,
  language: string
): Monaco.editor.ITextModel {
  if (file.type !== FileSystemItemType.FILE) {
    throw new Error("Cannot create a Monaco model for a folder");
  }

  const existingModel = getModel(
    monaco,
    projectId,
    file.path
  );

  if (existingModel) {
    return existingModel;
  }

  const uri = getFileUri(
    monaco,
    projectId,
    file.path
  );

  return monaco.editor.createModel(
    file.content,
    language,
    uri
  );
}

export function disposeModel(
  monaco: typeof Monaco,
  projectId: string,
  filePath: string
): void {
  const model = getModel(
    monaco,
    projectId,
    filePath
  );

  model?.dispose();
}

