export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFolderRequest {
  name: string;
  parentId?: string | null;
}

export interface RenameFolderRequest {
  name: string;
}

export interface MoveFolderRequest {
  parentId: string | null;
}

export interface FolderState {
  folders: Folder[];
  currentFolderChildren: Folder[];
  activeFolderId: string | null;
  breadcrumb: Folder[];
  loading: boolean;
  childrenLoading: boolean;
  creating: boolean;
  updating: boolean;
  deleting: boolean;

  error: string | null;
}