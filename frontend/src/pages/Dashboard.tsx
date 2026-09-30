import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  FileText,
  File,
  Image,
  FileSpreadsheet,
  Clock3,
  HardDrive,
  Folder,
  Sparkles,
  X,
  Grid,
  List,
  Plus,
} from "lucide-react";

import { showToast } from "../redux/features/toast/toastSlice";
import {
  fetchUserStorageStats,
  type UserStorageStats,
} from "../services/userService";

import ReplaceDocumentModal from "../components/documents/ReplaceDocumentModal";
import DocumentVersionHistoryModal from "../components/documents/DocumentVersionHistoryModal";
import ShareDocumentModal from "../components/documents/ShareDocumentModal";
import ManageCollaboratorsModal from "../components/documents/ManageCollaboratorsModal";
import DocumentPreviewModal from "../components/documents/DocumentPreviewModal";
import AIMetadataInspector from "../components/documents/AIMetadataInspector";

import { fetchSharedDocuments } from "../redux/features/documentSharing/documentSharingSlice";

import {
  selectSharedDocuments,
  selectSharedDocumentsLoading,
} from "../redux/features/documentSharing/documentSharingSelectors";

import { useAppDispatch, useAppSelector } from "../redux/hooks";

import RenameDocumentModal from "../components/documents/RenameDocumentModal";
import MoveDocumentModal from "../components/documents/MoveDocumentModal";

import {
  fetchFolderChildren,
  fetchFolderPath,
  fetchRootFolders,
  setActiveFolder,
} from "../redux/features/folders/folderSlice";

import {
  selectActiveFolderId,
  selectFolders,
  selectCurrentFolderChildren,
  selectFolderChildrenLoading,
  selectFolderBreadcrumb,
} from "../redux/features/folders/folderSelectors";

import {
  fetchDocuments,
  fetchRecentDocuments,
  searchDocuments,
} from "../redux/features/documents/documentSlice";

import { getDocumentContentApi } from "../redux/features/documents/documentApi";

import {
  selectDocuments,
  selectDocumentsLoading,
  selectDocumentSearch,
  selectRecentDocuments,
  selectRecentDocumentsLoading,
} from "../redux/features/documents/documentSelectors";

import FolderCard from "../components/folders/FolderCard";
import FolderBreadcrumb from "../components/folders/FolderBreadcrumb";

import RenameFolderModal from "../components/folders/RenameFolderModal";
import MoveFolderModal from "../components/folders/MoveFolderModal";
import DeleteFolderModal from "../components/folders/DeleteFolderModal";

import DocumentActionMenu from "../components/documents/DocumentActionMenu";

import type {
  Document,
  DocumentSearchScope,
} from "../redux/features/documents/documentTypes";

interface DashboardOutletContext {
  activeSection: string;
  searchQuery: string;
  searchScope: DocumentSearchScope;
  selectedTag: string | null;

  onUploadClick: () => void;
  onClearFilter: () => void;
}

const getDocumentIcon = (mimeType: string) => {
  if (mimeType.startsWith("image/")) {
    return Image;
  }

  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) {
    return FileSpreadsheet;
  }

  if (mimeType === "application/pdf") {
    return FileText;
  }

  return File;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 1,
  )} ${units[index]}`;
};

const formatModifiedDate = (date: string) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown";
  }

  return value.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getFileType = (mimeType: string) => {
  const subtype = mimeType.split("/").pop();

  return subtype ? subtype.toUpperCase() : "FILE";
};

const renderLoadingSkeletons = (viewMode: "grid" | "list") => {
  if (viewMode === "list") {
    return (
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-5 py-4">
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-slate-100" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-2/5 animate-pulse rounded bg-slate-100" />
              <div className="h-2 w-1/3 animate-pulse rounded bg-slate-100" />
            </div>

            <div className="h-7 w-16 animate-pulse rounded-full bg-slate-100" />

            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-slate-200 bg-white p-3"
        >
          <div className="flex items-start justify-between">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-100" />

            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
          </div>

          <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-slate-100" />

          <div className="mt-2 h-2 w-1/2 animate-pulse rounded bg-slate-100" />

          <div className="mt-3 flex items-center justify-between">
            <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="h-2 w-20 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const dispatch = useAppDispatch();

  const {
    activeSection,
    searchQuery,
    searchScope,
    selectedTag,
    onUploadClick,
    onClearFilter,
  } = useOutletContext<DashboardOutletContext>();

  // -------------------------------------------------------------------------
  // VIEW MODE
  // -------------------------------------------------------------------------

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  // -------------------------------------------------------------------------
  // STORAGE
  // -------------------------------------------------------------------------

  const [storageStats, setStorageStats] = useState<UserStorageStats | null>(
    null,
  );
  // -------------------------------------------------------------------------
  // DOCUMENT MODAL STATE
  // -------------------------------------------------------------------------

  const [selectedDocument, setSelectedDocument] = useState<Document | null>(
    null,
  );

  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);

  const [aiMetadataDocument, setAIMetadataDocument] = useState<Document | null>(
    null,
  );

  const [shareDocument, setShareDocument] = useState<Document | null>(null);

  const [manageCollaboratorsDocument, setManageCollaboratorsDocument] =
    useState<Document | null>(null);

  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);

  const [isVersionHistoryModalOpen, setIsVersionHistoryModalOpen] =
    useState(false);

  const [isRenameDocumentModalOpen, setIsRenameDocumentModalOpen] =
    useState(false);

  const [isMoveDocumentModalOpen, setIsMoveDocumentModalOpen] = useState(false);

  // -------------------------------------------------------------------------
  // FOLDER STATE
  // -------------------------------------------------------------------------

  const [selectedFolder, setSelectedFolder] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);

  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // -------------------------------------------------------------------------
  // REDUX DATA
  // -------------------------------------------------------------------------

  const activeFolderId = useAppSelector(selectActiveFolderId);

  const folders = useAppSelector(selectFolders);

  const currentFolderChildren = useAppSelector(selectCurrentFolderChildren);

  const childrenLoading = useAppSelector(selectFolderChildrenLoading);

  const breadcrumb = useAppSelector(selectFolderBreadcrumb);

  const documents = useAppSelector(selectDocuments);

  const documentsLoading = useAppSelector(selectDocumentsLoading);

  const recentDocuments = useAppSelector(selectRecentDocuments);

  const recentDocumentsLoading = useAppSelector(selectRecentDocumentsLoading);

  const documentSearch = useAppSelector(selectDocumentSearch);

  const sharedDocuments = useAppSelector(selectSharedDocuments);

  const sharedDocumentsLoading = useAppSelector(selectSharedDocumentsLoading);

  const safeFolders = folders ?? [];

  const safeFolderChildren = currentFolderChildren ?? [];

  const safeBreadcrumb = breadcrumb ?? [];

  const safeDocuments = documents ?? [];

  const safeSharedDocuments = sharedDocuments ?? [];

  // -------------------------------------------------------------------------
  // LOAD ACTIVE FOLDER CHILDREN
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (activeSection === "shared") {
      return;
    }

    if (activeFolderId) {
      dispatch(fetchFolderChildren(activeFolderId));
    }
  }, [activeSection, activeFolderId, dispatch]);

  // -------------------------------------------------------------------------
  // LOAD DOCUMENTS
  // -------------------------------------------------------------------------

  // -------------------------------------------------------------------------
  // LOAD DOCUMENTS
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (activeSection === "shared") {
      dispatch(
        fetchSharedDocuments({
          page: 0,
          size: 20,
        }),
      );

      return;
    }

    // Recent Activity has its own document source.
    if (activeSection === "recent") {
      dispatch(
        fetchRecentDocuments({
          page: 0,
          size: 20,
        }),
      );

      return;
    }

    const normalizedQuery = searchQuery.trim();

    const isSearching =
      normalizedQuery.length > 0 ||
      selectedTag !== null ||
      searchScope !== "ALL";

    if (isSearching) {
      dispatch(
        searchDocuments({
          query: normalizedQuery,
          category: selectedTag,
          scope: searchScope,
          page: 0,
          size: 20,
        }),
      );

      return;
    }

    dispatch(fetchDocuments(activeFolderId));
  }, [
    activeSection,
    activeFolderId,
    searchQuery,
    selectedTag,
    searchScope,
    dispatch,
  ]);

  // -------------------------------------------------------------------------
  // LOAD RECENT DOCUMENTS
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (activeSection !== "all-files") {
      return;
    }

    dispatch(
      fetchRecentDocuments({
        page: 0,
        size: 6,
      }),
    );
  }, [activeSection, dispatch]);

  // -------------------------------------------------------------------------
  // LOAD STORAGE STATS
  // -------------------------------------------------------------------------

  useEffect(() => {
    fetchUserStorageStats()
      .then((data) => setStorageStats(data))
      .catch((error) => {
        console.error("Failed to load storage stats:", error);
      });
  }, []);

  const storageUsedMB = storageStats
    ? storageStats.usedBytes / (1024 * 1024)
    : 0;

  const storagePercentage = storageStats
    ? Math.min(100, storageStats.usagePercentage)
    : 0;

  const formattedStorageUsed =
    storageUsedMB < 1024
      ? `${storageUsedMB.toFixed(1)} MB`
      : `${(storageUsedMB / 1024).toFixed(2)} GB`;

  // -------------------------------------------------------------------------
  // ACTIVE FOLDER
  // -------------------------------------------------------------------------

  const activeFolder =
    safeBreadcrumb.length > 0
      ? safeBreadcrumb[safeBreadcrumb.length - 1]
      : safeFolders.find((folder) => folder.id === activeFolderId);

  const isFolderActive =
    activeFolderId !== null && activeFolderId !== undefined;

  // -------------------------------------------------------------------------
  // FOLDER NAVIGATION
  // -------------------------------------------------------------------------

  const handleFolderClick = (folderId: string) => {
    dispatch(setActiveFolder(folderId));
    dispatch(fetchFolderPath(folderId));
  };

  // -------------------------------------------------------------------------
  // REFRESH CONTENT
  // -------------------------------------------------------------------------

  const refreshFolderContents = async () => {
    if (activeSection === "shared") {
      await dispatch(
        fetchSharedDocuments({
          page: 0,
          size: 20,
        }),
      );

      return;
    }

    if (activeFolderId) {
      await dispatch(fetchFolderChildren(activeFolderId));
      await dispatch(fetchFolderPath(activeFolderId));
    } else {
      await dispatch(fetchRootFolders());
    }

    const normalizedQuery = searchQuery.trim();

    const isSearching =
      normalizedQuery.length > 0 ||
      selectedTag !== null ||
      searchScope !== "ALL";

    if (isSearching) {
      await dispatch(
        searchDocuments({
          query: normalizedQuery,
          category: selectedTag,
          scope: searchScope,
          page: documentSearch.page,
          size: documentSearch.size,
        }),
      );
    } else {
      await dispatch(fetchDocuments(activeFolderId));
    }

    if (activeSection === "all-files") {
      await dispatch(
        fetchRecentDocuments({
          page: 0,
          size: 6,
        }),
      );
    }
  };

  // -------------------------------------------------------------------------
  // FOLDER ACTIONS
  // -------------------------------------------------------------------------

  const handleRenameFolder = (folderId: string, folderName: string) => {
    setSelectedFolder({
      id: folderId,
      name: folderName,
    });

    setIsRenameModalOpen(true);
  };

  const handleMoveFolder = (folderId: string, folderName: string) => {
    setSelectedFolder({
      id: folderId,
      name: folderName,
    });

    setIsMoveModalOpen(true);
  };

  const handleDeleteFolder = (folderId: string, folderName: string) => {
    setSelectedFolder({
      id: folderId,
      name: folderName,
    });

    setIsDeleteModalOpen(true);
  };

  const handleCloseFolderModal = () => {
    setIsRenameModalOpen(false);
    setIsMoveModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedFolder(null);
  };

  // -------------------------------------------------------------------------
  // DOCUMENT ACTIONS
  // -------------------------------------------------------------------------

  const handleViewDocument = (document: Document) => {
    setPreviewDocument(document);
  };

  const handleAIMetadata = (document: Document) => {
    setAIMetadataDocument(document);
  };

  const handleDownloadDocument = async (document: Document) => {
    try {
      const blob = await getDocumentContentApi(document.id, true);

      const url = URL.createObjectURL(blob);

      const link = window.document.createElement("a");

      link.href = url;
      link.download = document.name;

      window.document.body.appendChild(link);

      link.click();

      link.remove();

      URL.revokeObjectURL(url);

      dispatch(
        showToast({
          type: "success",
          message: "Document downloaded successfully.",
        }),
      );
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to download the document.",
        }),
      );
    }
  };

  const handleRenameDocument = (document: Document) => {
    setSelectedDocument(document);
    setIsRenameDocumentModalOpen(true);
  };

  const handleCloseRenameDocumentModal = () => {
    setIsRenameDocumentModalOpen(false);
    setSelectedDocument(null);
  };

  const handleMoveDocument = (document: Document) => {
    setSelectedDocument(document);
    setIsMoveDocumentModalOpen(true);
  };

  const handleReplaceDocument = (document: Document) => {
    setSelectedDocument(document);
    setIsReplaceModalOpen(true);
  };

  const handleCloseReplaceDocumentModal = () => {
    setIsReplaceModalOpen(false);
    setSelectedDocument(null);
  };

  const handleVersionHistory = (document: Document) => {
    setSelectedDocument(document);
    setIsVersionHistoryModalOpen(true);
  };

  const handleCloseVersionHistory = () => {
    setIsVersionHistoryModalOpen(false);
    setSelectedDocument(null);
  };

  const handleCloseMoveDocumentModal = () => {
    setIsMoveDocumentModalOpen(false);
    setSelectedDocument(null);
  };

  const handleShareDocument = (document: Document) => {
    setShareDocument(document);
  };

  const handleManageAccess = (document: Document) => {
    setManageCollaboratorsDocument(document);
  };

  // -------------------------------------------------------------------------
  // DOCUMENT FILTERING
  // -------------------------------------------------------------------------

  const filteredDocuments =
    activeSection === "shared"
      ? safeSharedDocuments.map((item) => item.document)
      : activeSection === "recent"
        ? recentDocuments
        : safeDocuments;

  // -------------------------------------------------------------------------
  // DOCUMENT LIST ITEM
  // -------------------------------------------------------------------------

  const renderDocumentListItem = (document: Document) => {
    const Icon = getDocumentIcon(document.mimeType);

    return (
      <div
        key={document.id}
        className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">
            {document.name}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
            <span>{getFileType(document.mimeType)}</span>

            <span>•</span>

            <span>{formatFileSize(document.sizeBytes)}</span>

            <span>•</span>

            <span>{formatModifiedDate(document.updatedAt)}</span>
          </div>
        </div>

        {document.category && (
          <span className="hidden rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500 sm:inline-flex">
            {document.category}
          </span>
        )}

        <DocumentActionMenu
          document={document}
          onView={handleViewDocument}
          onDownload={handleDownloadDocument}
          onAIMetadata={handleAIMetadata}
          onRename={handleRenameDocument}
          onMove={handleMoveDocument}
          onReplace={handleReplaceDocument}
          onVersionHistory={handleVersionHistory}
          onShare={handleShareDocument}
          onManageAccess={handleManageAccess}
        />
      </div>
    );
  };

  // -------------------------------------------------------------------------
  // DOCUMENT GRID ITEM
  // -------------------------------------------------------------------------

  const renderDocumentGridItem = (document: Document) => {
    const Icon = getDocumentIcon(document.mimeType);

    return (
      <div
        key={document.id}
        className="group rounded-xl border border-slate-200 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Icon className="h-4.5 w-4.5" />
          </div>

          <DocumentActionMenu
            document={document}
            onView={handleViewDocument}
            onDownload={handleDownloadDocument}
            onAIMetadata={handleAIMetadata}
            onRename={handleRenameDocument}
            onMove={handleMoveDocument}
            onReplace={handleReplaceDocument}
            onVersionHistory={handleVersionHistory}
            onShare={handleShareDocument}
            onManageAccess={handleManageAccess}
          />
        </div>

        <h4 className="mt-3 truncate text-sm font-semibold text-slate-800">
          {document.name}
        </h4>

        <p className="mt-1 text-[10px] text-slate-400">
          {getFileType(document.mimeType)} •{" "}
          {formatFileSize(document.sizeBytes)}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          {document.category ? (
            <span className="truncate rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
              {document.category}
            </span>
          ) : (
            <span />
          )}

          <span className="shrink-0 text-[10px] text-slate-400">
            {formatModifiedDate(document.updatedAt)}
          </span>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------------------
  // CONTENT STATE
  // -------------------------------------------------------------------------

  const contentLoading =
    activeSection === "shared"
      ? sharedDocumentsLoading
      : activeSection === "recent"
        ? recentDocumentsLoading
        : childrenLoading || documentsLoading || documentSearch.searching;

  const isSearching =
    activeSection !== "shared" &&
    (searchQuery.trim().length > 0 ||
      selectedTag !== null ||
      searchScope !== "ALL");

  const hasFolders =
    activeSection !== "shared" &&
    activeSection !== "recent" &&
    !isSearching &&
    safeFolderChildren.length > 0;

  const hasDocuments = filteredDocuments.length > 0;

  const hasContent = hasFolders || hasDocuments;

  const hasSearchOrFilter = isSearching;

  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* ================================================================ */}
      {/* ZEN STORE HEADER + STATISTICS                                    */}
      {/* ================================================================ */}

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* Welcome */}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Sparkles className="h-4.5 w-4.5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                  Zen Store
                </span>

                <span className="text-slate-300">•</span>

                <span className="hidden text-[10px] text-slate-400 sm:inline">
                  Personal knowledge repository
                </span>
              </div>

              <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-slate-900">
                Welcome back, Zaheer
              </h2>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 text-xs text-slate-400 lg:flex">
            Manage your files and documents
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 border-t border-slate-100 sm:grid-cols-4">
          {/* Documents */}
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3 sm:border-b-0 sm:border-r">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <FileText className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Documents
              </p>

              <p className="text-lg font-bold text-slate-900">
                {activeSection === "shared"
                  ? safeSharedDocuments.length
                  : safeDocuments.length}
              </p>
            </div>
          </div>

          {/* Folders */}
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3 sm:border-b-0 sm:border-r">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Folder className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Folders
              </p>

              <p className="text-lg font-bold text-slate-900">
                {isFolderActive
                  ? safeFolderChildren.length
                  : safeFolders.length}
              </p>
            </div>
          </div>

          {/* Recently Added */}
          <div className="flex items-center gap-3 border-slate-100 px-5 py-3 sm:border-r">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Clock3 className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Recent
              </p>

              <p className="text-lg font-bold text-slate-900">
                {recentDocuments.length}
              </p>
            </div>
          </div>

          {/* Storage */}
          <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3 sm:border-t-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <HardDrive className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  Storage
                </p>

                <span className="text-[10px] font-semibold text-teal-700">
                  {storageStats ? `${storagePercentage.toFixed(0)}%` : "—"}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-500"
                    style={{
                      width: `${Math.max(storagePercentage, storageStats ? 2 : 0)}%`,
                    }}
                  />
                </div>

                <span className="shrink-0 text-[10px] font-medium text-slate-500">
                  {storageStats ? formattedStorageUsed : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* ALL FILES                                                        */}
      {/* ================================================================ */}

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* ALL FILES HEADER */}
        <div className="border-b border-slate-100 px-5 py-4">
          {isFolderActive && activeSection !== "shared" && (
            <div className="mb-3">
              <FolderBreadcrumb breadcrumb={safeBreadcrumb} />
            </div>
          )}

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-bold uppercase text-slate-900">
                  {activeSection === "shared"
                    ? "Shared with Me"
                    : activeSection === "recent"
                      ? "Recent Activity"
                      : selectedTag
                        ? `${selectedTag} Documents`
                        : isFolderActive && activeFolder
                          ? activeFolder.name
                          : "All Files"}
                </h3>

                {selectedTag && activeSection !== "shared" && (
                  <button
                    type="button"
                    onClick={onClearFilter}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 transition-colors hover:bg-slate-200"
                  >
                    <span>Clear Filter</span>

                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <p className="mt-0.5 truncate text-xs text-slate-500">
                {searchQuery
                  ? `Filtering results for "${searchQuery}"`
                  : activeSection === "shared"
                    ? "Documents that other users have shared with you"
                    : activeSection === "recent"
                      ? "Your most recently updated documents"
                      : isFolderActive && activeFolder
                        ? `Documents inside ${activeFolder.name}`
                        : "Manage, organize, and inspect your documents securely"}
              </p>
            </div>

            {/* ACTIONS */}
            <div className="flex shrink-0 items-center gap-2">
              {/* Grid/List */}
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    viewMode === "grid"
                      ? "bg-white text-teal-700 shadow-2xs"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    viewMode === "list"
                      ? "bg-white text-teal-700 shadow-2xs"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                  aria-label="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Add New */}
              <button
                type="button"
                onClick={onUploadClick}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />

                <span>Add New</span>
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CONTENT                                                       */}
        {/* ============================================================ */}

        {contentLoading ? (
          renderLoadingSkeletons(viewMode)
        ) : !hasContent ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              {hasSearchOrFilter ? (
                <FileText className="h-6 w-6" />
              ) : isFolderActive ? (
                <Folder className="h-6 w-6" />
              ) : (
                <FileText className="h-6 w-6" />
              )}
            </div>

            <h4 className="mt-3 text-sm font-semibold text-slate-800">
              {hasSearchOrFilter
                ? "No matching documents"
                : activeSection === "shared"
                  ? "No shared documents"
                  : activeSection === "recent"
                    ? "No recent documents"
                    : isFolderActive
                      ? "Empty folder"
                      : "No documents or folders yet"}
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              {hasSearchOrFilter
                ? "No documents match your current search or category filter."
                : activeSection === "shared"
                  ? "Documents shared with you will appear here."
                  : activeSection === "recent"
                    ? "Your recently updated documents will appear here."
                    : isFolderActive
                      ? "This folder does not contain any folders or documents yet."
                      : "Upload a document or create a folder to get started."}
            </p>
          </div>
        ) : (
          <>
            {/* ======================================================== */}
            {/* FOLDERS                                                   */}
            {/* ======================================================== */}

            {activeSection !== "shared" &&
              activeSection !== "recent" &&
              !isSearching &&
              safeFolderChildren.length > 0 && (
                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {safeFolderChildren.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      id={folder.id}
                      name={folder.name}
                      onClick={handleFolderClick}
                      onRename={handleRenameFolder}
                      onMove={handleMoveFolder}
                      onDelete={handleDeleteFolder}
                    />
                  ))}
                </div>
              )}

            {/* ======================================================== */}
            {/* DOCUMENTS                                                 */}
            {/* ======================================================== */}

            {filteredDocuments.length > 0 && (
              <>
                {activeSection !== "shared" &&
                  activeSection !== "recent" &&
                  !isSearching &&
                  safeFolderChildren.length > 0 && (
                    <div className="border-t border-slate-100" />
                  )}

                {viewMode === "list" ? (
                  <div className="divide-y divide-slate-100">
                    {filteredDocuments.map(renderDocumentListItem)}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredDocuments.map(renderDocumentGridItem)}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
      {/* ================================================================ */}
      {/* RECENT DOCUMENTS                                                 */}
      {/* ================================================================ */}

      {activeSection === "all-files" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="border-b border-slate-100 px-5 py-3">
            <div className="min-w-0">
              <h3 className="font-serif text-base font-bold text-slate-900">
                Recent Documents
              </h3>

              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                Your latest updated documents
              </p>
            </div>
          </div>

          {recentDocumentsLoading ? (
            renderLoadingSkeletons(viewMode)
          ) : recentDocuments.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                <Clock3 className="h-5 w-5" />
              </div>

              <p className="mt-3 text-xs font-medium text-slate-600">
                No recent documents
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                Your recently updated documents will appear here.
              </p>
            </div>
          ) : viewMode === "list" ? (
            <div className="divide-y divide-slate-100">
              {recentDocuments.map(renderDocumentListItem)}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recentDocuments.map(renderDocumentGridItem)}
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* AI INFORMATION — COMPACT                                        */}
      {/* ================================================================ */}

      <section className="rounded-2xl border border-teal-100 bg-teal-50/50 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow-2xs">
            <Sparkles className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-slate-800">
              AI-powered organization
            </h3>

            <p className="truncate text-[11px] text-slate-500">
              Automatically extract keywords, categories, and metadata to make
              your knowledge repository easier to search and organize.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* DOCUMENT PREVIEW MODAL                                           */}
      {/* ================================================================ */}

      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
        />
      )}

      {/* ================================================================ */}
      {/* AI METADATA INSPECTOR                                            */}
      {/* ================================================================ */}

      {aiMetadataDocument && (
        <AIMetadataInspector
          document={aiMetadataDocument}
          onClose={() => setAIMetadataDocument(null)}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* MOVE DOCUMENT MODAL                                              */}
      {/* ================================================================ */}

      {selectedDocument && (
        <MoveDocumentModal
          isOpen={isMoveDocumentModalOpen}
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
          currentFolderId={selectedDocument.folderId}
          onClose={handleCloseMoveDocumentModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* RENAME DOCUMENT MODAL                                            */}
      {/* ================================================================ */}

      {selectedDocument && isRenameDocumentModalOpen && (
        <RenameDocumentModal
          isOpen={isRenameDocumentModalOpen}
          documentId={selectedDocument.id}
          currentName={selectedDocument.name}
          onClose={handleCloseRenameDocumentModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* REPLACE DOCUMENT MODAL                                           */}
      {/* ================================================================ */}

      {selectedDocument && isReplaceModalOpen && (
        <ReplaceDocumentModal
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
          onClose={handleCloseReplaceDocumentModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* VERSION HISTORY MODAL                                            */}
      {/* ================================================================ */}

      {selectedDocument && isVersionHistoryModalOpen && (
        <DocumentVersionHistoryModal
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
          onClose={handleCloseVersionHistory}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* SHARE DOCUMENT MODAL                                             */}
      {/* ================================================================ */}

      {shareDocument && (
        <ShareDocumentModal
          document={shareDocument}
          onClose={() => setShareDocument(null)}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* MANAGE COLLABORATORS MODAL                                       */}
      {/* ================================================================ */}

      {manageCollaboratorsDocument && (
        <ManageCollaboratorsModal
          document={manageCollaboratorsDocument}
          onClose={() => setManageCollaboratorsDocument(null)}
        />
      )}

      {/* ================================================================ */}
      {/* RENAME FOLDER MODAL                                              */}
      {/* ================================================================ */}

      {selectedFolder && (
        <RenameFolderModal
          isOpen={isRenameModalOpen}
          folderId={selectedFolder.id}
          currentName={selectedFolder.name}
          onClose={handleCloseFolderModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* MOVE FOLDER MODAL                                                */}
      {/* ================================================================ */}

      {selectedFolder && (
        <MoveFolderModal
          isOpen={isMoveModalOpen}
          folderId={selectedFolder.id}
          folderName={selectedFolder.name}
          onClose={handleCloseFolderModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* ================================================================ */}
      {/* DELETE FOLDER MODAL                                              */}
      {/* ================================================================ */}

      {selectedFolder && (
        <DeleteFolderModal
          isOpen={isDeleteModalOpen}
          folderId={selectedFolder.id}
          folderName={selectedFolder.name}
          onClose={handleCloseFolderModal}
          onSuccess={refreshFolderContents}
        />
      )}
    </div>
  );
};

export default Dashboard;
