export type DocumentStatus = "PROCESSING" | "READY" | "FAILED";

export type DocumentRole = "OWNER" | "EDITOR" | "VIEWER";

export type DocumentSearchScope = "ALL" | "OWNED" | "SHARED";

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

  deleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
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

export interface DocumentSearchState {
  query: string;
  category: string | null;
  scope: DocumentSearchScope;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  searching: boolean;
}

export interface DocumentState {
  documents: Document[];

  recentDocuments: Document[];
  recentDocumentsLoading: boolean;

  loading: boolean;
  uploading: boolean;
  replacing: boolean;
  renaming: boolean;
  moving: boolean;
  reprocessing: boolean;

  categories: CategoryCount[];
  categoriesLoading: boolean;

  trashDocuments: Document[];
  trashLoading: boolean;
  restoring: boolean;
  permanentlyDeleting: boolean;

  search: DocumentSearchState;

  error: string | null;
}

export interface CategoryCount {
  category: string;
  count: number;
}
