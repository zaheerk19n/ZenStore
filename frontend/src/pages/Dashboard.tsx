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
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import { showToast } from "../redux/features/toast/toastSlice";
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
  searchDocuments,
} from "../redux/features/documents/documentSlice";

import { getDocumentContentApi } from "../redux/features/documents/documentApi";

import {
  selectDocuments,
  selectDocumentsLoading,
  selectDocumentSearch,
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

interface DashboardProps {
  viewMode?: "grid" | "list";
}

interface DashboardOutletContext {
  activeSection: string;
  searchQuery: string;
  searchScope: DocumentSearchScope;
  selectedTag: string | null;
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
    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-start justify-between">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />

            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
          </div>

          <div className="mt-4 h-3 w-3/4 animate-pulse rounded bg-slate-100" />

          <div className="mt-2 h-2 w-1/2 animate-pulse rounded bg-slate-100" />

          <div className="mt-4 flex items-center justify-between">
            <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="h-2 w-20 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
};

const Dashboard = ({ viewMode = "grid" }: DashboardProps) => {
  const dispatch = useAppDispatch();

  const { activeSection, searchQuery, searchScope, selectedTag } =
    useOutletContext<DashboardOutletContext>();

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
  const activeFolderId = useAppSelector(selectActiveFolderId);
  const folders = useAppSelector(selectFolders);
  const currentFolderChildren = useAppSelector(selectCurrentFolderChildren);
  const childrenLoading = useAppSelector(selectFolderChildrenLoading);
  const breadcrumb = useAppSelector(selectFolderBreadcrumb);

  const documents = useAppSelector(selectDocuments);
  const documentsLoading = useAppSelector(selectDocumentsLoading);
  const documentSearch = useAppSelector(selectDocumentSearch);

  const sharedDocuments = useAppSelector(selectSharedDocuments);
  const sharedDocumentsLoading = useAppSelector(selectSharedDocumentsLoading);

  const safeFolders = folders ?? [];
  const safeFolderChildren = currentFolderChildren ?? [];
  const safeBreadcrumb = breadcrumb ?? [];
  const safeDocuments = documents ?? [];
  const safeSharedDocuments = sharedDocuments ?? [];

  // -------------------------------------------------------------------------
  // FOLDER ACTION MODALS
  // -------------------------------------------------------------------------

  const [selectedFolder, setSelectedFolder] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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
  // LOAD DOCUMENTS FOR CURRENT LOCATION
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

    const normalizedQuery = searchQuery.trim();

    const isSearching =
      activeSection !== "shared" &&
      (normalizedQuery.length > 0 ||
        selectedTag !== null ||
        searchScope !== "ALL");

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
  // REFRESH FOLDER CONTENTS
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
      activeSection !== "shared" &&
      (normalizedQuery.length > 0 ||
        selectedTag !== null ||
        searchScope !== "ALL");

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

  const handleCloseVersionHistoryModal = () => {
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
      : safeDocuments;

  // -------------------------------------------------------------------------
  // PAGE TITLE
  // -------------------------------------------------------------------------

  const getSectionTitle = () => {
    if (selectedTag && activeSection !== "shared") {
      return `${selectedTag} Documents`;
    }

    if (activeSection === "shared") {
      return "Shared with Me";
    }

    if (isFolderActive && activeFolder) {
      return activeFolder.name;
    }

    if (activeSection === "recent") {
      return "Recent Documents";
    }

    if (activeSection === "trash") {
      return "Trash";
    }

    return "Recent Documents";
  };

  // -------------------------------------------------------------------------
  // PAGE DESCRIPTION
  // -------------------------------------------------------------------------

  const getSectionDescription = () => {
    if (searchQuery && activeSection !== "shared") {
      return `Showing results for "${searchQuery}"`;
    }

    if (activeSection === "shared") {
      return "Documents that other users have shared with you";
    }

    if (isFolderActive && activeFolder) {
      return `Documents inside ${activeFolder.name}`;
    }

    return "Your latest files and documents";
  };

  // -------------------------------------------------------------------------
  // DOCUMENT LIST ITEM
  // -------------------------------------------------------------------------

  const renderDocumentListItem = (document: Document) => {
    const Icon = getDocumentIcon(document.mimeType);

    return (
      <div
        key={document.id}
        className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-slate-50"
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
        className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Icon className="h-5 w-5" />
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

        <h4 className="mt-4 truncate text-sm font-semibold text-slate-800">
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

  const contentLoading =
    activeSection === "shared"
      ? sharedDocumentsLoading
      : childrenLoading || documentsLoading || documentSearch.searching;

  const isSearching =
    activeSection !== "shared" &&
    (searchQuery.trim().length > 0 ||
      selectedTag !== null ||
      searchScope !== "ALL");

  const hasFolders =
    activeSection !== "shared" && !isSearching && safeFolderChildren.length > 0;

  const hasDocuments = filteredDocuments.length > 0;

  const hasContent = hasFolders || hasDocuments;

  const hasSearchOrFilter = isSearching;

  return (
    <div className="space-y-6">
      {/* WELCOME */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-600" />

              <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                Zen Store
              </span>
            </div>

            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Welcome back, Zaheer
            </h2>

            <p className="mt-1 max-w-xl text-sm text-slate-500">
              Your personal knowledge repository is ready. Manage your
              documents, folders, and files from one place.
            </p>
          </div>

          <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 sm:flex">
            <FileText className="h-7 w-7" />
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* DOCUMENTS */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <FileText className="h-4 w-4" />
            </div>

            <ArrowUpRight className="h-4 w-4 text-slate-300" />
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            Total Documents
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {activeSection === "shared"
              ? safeSharedDocuments.length
              : safeDocuments.length}
          </p>
        </div>

        {/* FOLDERS */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Folder className="h-4 w-4" />
            </div>

            <ArrowUpRight className="h-4 w-4 text-slate-300" />
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">Folders</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {isFolderActive ? safeFolderChildren.length : safeFolders.length}
          </p>
        </div>

        {/* RECENT */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Clock3 className="h-4 w-4" />
            </div>

            <ArrowUpRight className="h-4 w-4 text-slate-300" />
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            Recently Added
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {activeSection === "shared"
              ? safeSharedDocuments.length
              : safeDocuments.length}
          </p>
        </div>

        {/* STORAGE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <HardDrive className="h-4 w-4" />
            </div>

            <span className="text-[10px] font-semibold text-teal-700">24%</span>
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            Storage Used
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">2.4 GB</p>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[24%] rounded-full bg-teal-600" />
          </div>
        </div>
      </section>

      {/* DOCUMENTS / FOLDERS */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="border-b border-slate-100 px-5 py-4">
          {isFolderActive && activeSection !== "shared" && (
            <div className="mb-3">
              <FolderBreadcrumb breadcrumb={safeBreadcrumb} />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {getSectionTitle()}
              </h3>

              <p className="mt-0.5 text-xs text-slate-500">
                {getSectionDescription()}
              </p>
            </div>

            <button
              type="button"
              className="text-xs font-semibold text-teal-700 transition-colors hover:text-teal-800"
            >
              View all
            </button>
          </div>
        </div>

        {/* CONTENT */}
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
                  : isFolderActive
                    ? "Empty folder"
                    : "No documents or folders yet"}
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              {hasSearchOrFilter
                ? "No documents match your current search or category filter."
                : activeSection === "shared"
                  ? "Documents shared with you will appear here."
                  : isFolderActive
                    ? "This folder does not contain any folders or documents yet."
                    : "Upload a document or create a folder to get started."}
            </p>
          </div>
        ) : (
          <>
            {/* FOLDERS */}
            {activeSection !== "shared" &&
              !isSearching &&
              safeFolderChildren.length > 0 && (
                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

            {/* DOCUMENTS */}
            {filteredDocuments.length > 0 && (
              <>
                {activeSection !== "shared" &&
                  !isSearching &&
                  safeFolderChildren.length > 0 && (
                    <div className="border-t border-slate-100" />
                  )}

                {viewMode === "list" ? (
                  <div className="divide-y divide-slate-100">
                    {filteredDocuments.map(renderDocumentListItem)}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredDocuments.map(renderDocumentGridItem)}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      {/* AI INFORMATION */}
      <section className="rounded-2xl border border-teal-100 bg-teal-50/50 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow-2xs">
            <Sparkles className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              AI-powered organization
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              Uploaded documents can be processed automatically to extract
              useful keywords, categories, and metadata, making your knowledge
              repository easier to search and organize.
            </p>
          </div>
        </div>
      </section>

      {/* DOCUMENT PREVIEW MODAL */}
      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
        />
      )}

      {/* AI METADATA INSPECTOR */}
      {aiMetadataDocument && (
        <AIMetadataInspector
          document={aiMetadataDocument}
          onClose={() => setAIMetadataDocument(null)}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* MOVE DOCUMENT MODAL */}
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

      {/* RENAME DOCUMENT MODAL */}
      {selectedDocument && isRenameDocumentModalOpen && (
        <RenameDocumentModal
          isOpen={isRenameDocumentModalOpen}
          documentId={selectedDocument.id}
          currentName={selectedDocument.name}
          onClose={handleCloseRenameDocumentModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* REPLACE DOCUMENT MODAL */}
      {selectedDocument && isReplaceModalOpen && (
        <ReplaceDocumentModal
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
          onClose={handleCloseReplaceDocumentModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* VERSION HISTORY MODAL */}
      {selectedDocument && isVersionHistoryModalOpen && (
        <DocumentVersionHistoryModal
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
          onClose={handleCloseVersionHistoryModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* SHARE DOCUMENT MODAL */}
      {shareDocument && (
        <ShareDocumentModal
          document={shareDocument}
          onClose={() => setShareDocument(null)}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* MANAGE COLLABORATORS MODAL */}
      {manageCollaboratorsDocument && (
        <ManageCollaboratorsModal
          document={manageCollaboratorsDocument}
          onClose={() => setManageCollaboratorsDocument(null)}
        />
      )}

      {/* RENAME FOLDER MODAL */}
      {selectedFolder && (
        <RenameFolderModal
          isOpen={isRenameModalOpen}
          folderId={selectedFolder.id}
          currentName={selectedFolder.name}
          onClose={handleCloseFolderModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* MOVE FOLDER MODAL */}
      {selectedFolder && (
        <MoveFolderModal
          isOpen={isMoveModalOpen}
          folderId={selectedFolder.id}
          folderName={selectedFolder.name}
          onClose={handleCloseFolderModal}
          onSuccess={refreshFolderContents}
        />
      )}

      {/* DELETE FOLDER MODAL */}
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
