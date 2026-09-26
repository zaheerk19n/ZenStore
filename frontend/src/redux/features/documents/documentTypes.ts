export type DocumentStatus = "PROCESSING" | "READY" | "FAILED";

export type DocumentRole = "OWNER" | "EDITOR" | "VIEWER";

export interface Document {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  category: string | null;
  status: DocumentStatus;
  keywords: string[];
  ownerId: string;
  folderId: string | null;
  myAccess: DocumentRole;
  createdAt: string;
  updatedAt: string;
}

export interface UploadDocumentRequest {
  file: File;
  folderId?: string | null;
}

export interface RenameDocumentRequest {
  name: string;
}

export interface MoveDocumentRequest {
  folderId: string | null;
}

export interface DocumentState {
  documents: Document[];
  loading: boolean;
  uploading: boolean;
  renaming: boolean;
  moving: boolean;
  error: string | null;
}

