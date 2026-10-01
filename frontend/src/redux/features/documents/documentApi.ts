import { api } from "../../../services/api";

import type {
  CategoryCount,
  Document,
  DocumentSearchScope,
  MoveDocumentRequest,
  RenameDocumentRequest,
  UploadDocumentRequest,
} from "./documentTypes";

// -------------------------------------------------------------------------
// TYPES
// -------------------------------------------------------------------------

export interface DocumentPageResponse {
  content: Document[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface DocumentSearchParams {
  q?: string;
  category?: string;
  scope?: DocumentSearchScope;
  page?: number;
  size?: number;
}

// -------------------------------------------------------------------------
// FETCH DOCUMENTS
// -------------------------------------------------------------------------

export const getDocumentsApi = async (
  folderId?: string | null,
): Promise<Document[]> => {
  const response = await api.get<DocumentPageResponse>(
    "/api/documents",
    {
      params:
        folderId !== undefined && folderId !== null
          ? { folderId }
          : {},
    },
  );

  return response.data.content;
};

// -------------------------------------------------------------------------
// SEARCH
// -------------------------------------------------------------------------

export const searchDocumentsApi = async (
  params: DocumentSearchParams,
): Promise<DocumentPageResponse> => {
  const response = await api.get<DocumentPageResponse>(
    "/api/documents/search",
    {
      params: {
        ...(params.q?.trim()
          ? { q: params.q.trim() }
          : {}),
        ...(params.category
          ? { category: params.category }
          : {}),
        scope: params.scope ?? "ALL",
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
    },
  );

  return response.data;
};

// -------------------------------------------------------------------------
// UPLOAD DOCUMENT
// -------------------------------------------------------------------------

export const uploadDocumentApi = async (
  data: UploadDocumentRequest,
): Promise<Document> => {
  const formData = new FormData();

  formData.append("file", data.file);

  if (data.folderId) {
    formData.append("folderId", data.folderId);
  }

  const response = await api.post<Document>(
    "/api/documents",
    formData,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// RENAME DOCUMENT
// -------------------------------------------------------------------------

export const renameDocumentApi = async (
  documentId: string,
  data: RenameDocumentRequest,
): Promise<Document> => {
  const response = await api.patch<Document>(
    `/api/documents/${documentId}`,
    data,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// MOVE DOCUMENT
// -------------------------------------------------------------------------

export const moveDocumentApi = async (
  documentId: string,
  data: MoveDocumentRequest,
): Promise<Document> => {
  const response = await api.post<Document>(
    `/api/documents/${documentId}/move`,
    data,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// DELETE DOCUMENT
// -------------------------------------------------------------------------

export const deleteDocumentApi = async (
  documentId: string,
): Promise<void> => {
  await api.delete(`/api/documents/${documentId}`);
};

// -------------------------------------------------------------------------
// DOCUMENT CONTENT
// -------------------------------------------------------------------------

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

// -------------------------------------------------------------------------
// CATEGORIES
// -------------------------------------------------------------------------

export const getDocumentCategoriesApi =
  async (): Promise<CategoryCount[]> => {
    const response = await api.get<CategoryCount[]>(
      "/api/documents/categories",
    );

    return response.data;
  };

// -------------------------------------------------------------------------
// REPLACE DOCUMENT CONTENT
// -------------------------------------------------------------------------

export const replaceDocumentContentApi = async (
  documentId: string,
  file: File,
): Promise<Document> => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.put<Document>(
    `/api/documents/${documentId}/content`,
    formData,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// REPROCESS DOCUMENT WITH AI
// -------------------------------------------------------------------------

export const reprocessDocumentApi = async (
  documentId: string,
): Promise<Document> => {
  const response = await api.post<Document>(
    `/api/documents/${documentId}/reprocess`,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// RECENT DOCUMENTS
// -------------------------------------------------------------------------

export const getRecentDocumentsApi = async (
  page = 0,
  size = 6,
): Promise<DocumentPageResponse> => {
  const response = await api.get<DocumentPageResponse>(
    "/api/documents/recent",
    {
      params: {
        page,
        size,
      },
    },
  );

  return response.data;
};

// -------------------------------------------------------------------------
// TRASH
// -------------------------------------------------------------------------

export const getTrashDocumentsApi = async (
  page = 0,
  size = 20,
): Promise<DocumentPageResponse> => {
  const response = await api.get<DocumentPageResponse>(
    "/api/documents/trash",
    {
      params: {
        page,
        size,
      },
    },
  );

  return response.data;
};

export const restoreDocumentApi = async (
  documentId: string,
): Promise<Document> => {
  const response = await api.post<Document>(
    `/api/documents/trash/${documentId}/restore`,
  );

  return response.data;
};

export const permanentlyDeleteDocumentApi = async (
  documentId: string,
): Promise<void> => {
  await api.delete(
    `/api/documents/trash/${documentId}`,
  );
};