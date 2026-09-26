import { api } from "../../../services/api";

import type {
  Document,
  MoveDocumentRequest,
  RenameDocumentRequest,
  UploadDocumentRequest,
} from "./documentTypes";

interface DocumentPageResponse {
  content: Document[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export const getDocumentsApi = async (
  folderId?: string | null
): Promise<Document[]> => {
  const response = await api.get<DocumentPageResponse>(
    "/api/documents",
    {
      params:
        folderId !== undefined && folderId !== null
          ? { folderId }
          : { root: true },
    }
  );

  return response.data.content;
};

export const uploadDocumentApi = async (
  data: UploadDocumentRequest
): Promise<Document> => {
  const formData = new FormData();

  formData.append("file", data.file);

  if (data.folderId) {
    formData.append("folderId", data.folderId);
  }

  const response = await api.post<Document>(
    "/api/documents",
    formData
  );

  return response.data;
};

export const renameDocumentApi = async (
  documentId: string,
  data: RenameDocumentRequest
): Promise<Document> => {
  const response = await api.patch<Document>(
    `/api/documents/${documentId}`,
    data
  );

  return response.data;
};

export const moveDocumentApi = async (
  documentId: string,
  data: MoveDocumentRequest
): Promise<Document> => {
  const response = await api.post<Document>(
    `/api/documents/${documentId}/move`,
    data
  );

  return response.data;
};

export const deleteDocumentApi = async (
  documentId: string
): Promise<void> => {
  await api.delete(`/api/documents/${documentId}`);
};

export const getDocumentContentApi = async (
  documentId: string,
  download = false,
): Promise<Blob> => {
  const response = await api.get<Blob>(
    `/api/documents/${documentId}/content`,
    {
      params: {
        download,
      },
      responseType: "blob",
    },
  );

  return response.data;
};