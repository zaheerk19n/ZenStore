import { api } from "../../../services/api";

import type { DocumentVersion } from "./documentVersionTypes";

// -------------------------------------------------------------------------
// VERSION HISTORY
// -------------------------------------------------------------------------

export const getDocumentVersionsApi = async (
  documentId: string,
): Promise<DocumentVersion[]> => {
  const response = await api.get<DocumentVersion[]>(
    `/api/documents/${documentId}/versions`,
  );

  return response.data;
};

// -------------------------------------------------------------------------
// VERSION CONTENT
// -------------------------------------------------------------------------

export const getDocumentVersionContentApi = async (
  documentId: string,
  versionId: string,
  download = false,
): Promise<Blob> => {
  const response = await api.get<Blob>(
    `/api/documents/${documentId}/versions/${versionId}/content`,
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
// RESTORE VERSION
// -------------------------------------------------------------------------

export const restoreDocumentVersionApi = async (
  documentId: string,
  versionId: string,
): Promise<void> => {
  await api.post(
    `/api/documents/${documentId}/versions/${versionId}/restore`,
  );
};