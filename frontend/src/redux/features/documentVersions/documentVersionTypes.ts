export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNo: number;
  resourceType: string;
  sizeBytes: number;
  archivedBy: string;
  createdAt: string;
}

export interface DocumentVersionState {
  versions: DocumentVersion[];
  loading: boolean;
  restoring: boolean;
  downloading: boolean;
  error: string | null;
}