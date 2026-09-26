import { api } from "../../../services/api";

import type {
  CreateFolderRequest,
  Folder,
  MoveFolderRequest,
  RenameFolderRequest,
} from "./folderTypes";

// ---------------------------------------------------------
// GET FOLDERS
// ---------------------------------------------------------

export const getFoldersApi = async (
  parentId?: string | null
): Promise<Folder[]> => {
  const response = await api.get<Folder[]>("/api/folders", {
    params:
      parentId !== undefined && parentId !== null
        ? { parentId }
        : undefined,
  });

  return response.data;
};

// ---------------------------------------------------------
// GET FOLDER PATH
// ---------------------------------------------------------

export const getFolderPathApi = async (
  folderId: string
): Promise<Folder[]> => {
  const response = await api.get<Folder[]>(
    `/api/folders/${folderId}/path`
  );

  return response.data;
};

// ---------------------------------------------------------
// CREATE FOLDER
// ---------------------------------------------------------

export const createFolderApi = async (
  data: CreateFolderRequest
): Promise<Folder> => {
  const response = await api.post<Folder>(
    "/api/folders",
    data
  );

  return response.data;
};

// ---------------------------------------------------------
// RENAME FOLDER
// ---------------------------------------------------------

export const renameFolderApi = async (
  folderId: string,
  data: RenameFolderRequest
): Promise<Folder> => {
  const response = await api.patch<Folder>(
    `/api/folders/${folderId}`,
    data
  );

  return response.data;
};

// ---------------------------------------------------------
// MOVE FOLDER
// ---------------------------------------------------------

export const moveFolderApi = async (
  folderId: string,
  data: MoveFolderRequest
): Promise<Folder> => {
  const response = await api.post<Folder>(
    `/api/folders/${folderId}/move`,
    data
  );

  return response.data;
};

// ---------------------------------------------------------
// DELETE FOLDER
// ---------------------------------------------------------

export const deleteFolderApi = async (
  folderId: string
): Promise<void> => {
  await api.delete(`/api/folders/${folderId}`);
};