import type { Document } from "../documents/documentTypes";

export type ShareableDocumentRole = "VIEWER" | "EDITOR";

export interface DocumentShare {
  userId: string;
  email: string;
  name: string;
  role: ShareableDocumentRole;
  sharedAt: string;
}

export interface ShareDocumentRequest {
  email: string;
  role: ShareableDocumentRole;
}

export interface UpdateDocumentShareRequest {
  role: ShareableDocumentRole;
}

export interface SharedDocument {
  document: Document;
  ownerName: string | null;
  ownerEmail: string | null;
  sharedAt: string;
}

export interface SharedDocumentPageResponse {
  content: SharedDocument[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface DocumentSharingState {
  shares: DocumentShare[];

  sharedDocuments: SharedDocument[];
  sharedDocumentsPage: number;
  sharedDocumentsSize: number;
  sharedDocumentsTotalElements: number;
  sharedDocumentsTotalPages: number;

  loading: boolean;
  sharing: boolean;
  updating: boolean;
  revoking: boolean;
  sharedDocumentsLoading: boolean;

  error: string | null;
}