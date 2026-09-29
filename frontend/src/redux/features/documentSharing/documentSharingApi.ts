import { api } from "../../../services/api";

import type {
  DocumentShare,
  ShareDocumentRequest,
  SharedDocumentPageResponse,
  UpdateDocumentShareRequest,
} from "./documentSharingTypes";

// -------------------------------------------------------------------------
// LIST SHARES
// -------------------------------------------------------------------------

export const getDocumentSharesApi = async (
  documentId: string,
): Promise<DocumentShare[]> => {
  const response = await api.get<DocumentShare[]>(
    `/api/documents/${documentId}/shares`,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// SHARE DOCUMENT
// -------------------------------------------------------------------------

export const shareDocumentApi = async (
  documentId: string,
  request: ShareDocumentRequest,
): Promise<DocumentShare> => {
  const response = await api.post<DocumentShare>(
    `/api/documents/${documentId}/shares`,
    request,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// UPDATE SHARE ROLE
// -------------------------------------------------------------------------

export const updateDocumentShareApi = async (
  documentId: string,
  userId: string,
  request: UpdateDocumentShareRequest,
): Promise<DocumentShare> => {
  const response = await api.patch<DocumentShare>(
    `/api/documents/${documentId}/shares/${userId}`,
    request,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// REVOKE / LEAVE SHARE
// -------------------------------------------------------------------------

export const revokeDocumentShareApi = async (
  documentId: string,
  userId: string,
): Promise<void> => {
  await api.delete(
    `/api/documents/${documentId}/shares/${userId}`,
  );
};

// -------------------------------------------------------------------------
// SHARED WITH ME
// -------------------------------------------------------------------------

export const getSharedDocumentsApi = async (
  page = 0,
  size = 20,
): Promise<SharedDocumentPageResponse> => {
  const response = await api.get<SharedDocumentPageResponse>(
    "/api/documents/shared-with-me",
    {
      params: {
        page,
        size,
      },
    },
  );

  return response.data;
};