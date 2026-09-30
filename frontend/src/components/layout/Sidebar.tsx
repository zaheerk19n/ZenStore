import { useCallback, useEffect, useState } from "react";
import {
  Folder,
  FileText,
  Clock,
  Trash2,
  Sparkles,
  ChevronRight,
  ChevronDown,
  HardDrive,
  ChevronLeft,
  Plus,
  Users,
  Shield,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { selectUser } from "../../redux/features/auth/authSelectors";
import { fetchDocumentCategories } from "../../redux/features/documents/documentSlice";
import { fetchSharedDocuments } from "../../redux/features/documentSharing/documentSharingSlice";
import {
  selectDocumentCategories,
  selectDocumentCategoriesLoading,
} from "../../redux/features/documents/documentSelectors";
import { selectSharedDocumentsTotalElements } from "../../redux/features/documentSharing/documentSharingSelectors";
import {
  fetchRootFolders,
  setActiveFolder,
} from "../../redux/features/folders/folderSlice";
import {
  selectFolders,
  selectActiveFolderId,
  selectFoldersLoading,
  selectFolderBreadcrumb,
  selectFolderCreating,
  selectFolderUpdating,
  selectFolderDeleting,
} from "../../redux/features/folders/folderSelectors";
import { getFoldersApi } from "../../redux/features/folders/folderApi";
import type { Folder as FolderType } from "../../redux/features/folders/folderTypes";
import { fetchUserStorageStats, type UserStorageStats } from "../../services/userService";

export interface SidebarProps {
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  onSelectTag?: (tag: string) => void;
  onCreateFolderClick?: () => void;
  onUpgradeClick?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  path?: string;
}

interface SidebarFolderTreeProps {
  folders: FolderType[];
  level?: number;
  activeFolderId: string | null;
  activeSection: string;
  isCollapsed: boolean;
  expandedFolders: Set<string>;
  childrenByParent: Record<string, FolderType[]>;
  loadingParents: Record<string, boolean>;
  onToggleExpand: (folderId: string, e?: React.MouseEvent) => void;
  onFolderClick: (folderId: string) => void;
}

function SidebarFolderTree({
  folders,
  level = 0,
  activeFolderId,
  activeSection,
  isCollapsed,
  expandedFolders,
  childrenByParent,
  loadingParents,
  onToggleExpand,
  onFolderClick,
}: SidebarFolderTreeProps) {
  if (!folders || folders.length === 0) return null;

  return (
    <div
      className={`space-y-0.5 ${
        level > 0 ? "ml-3 pl-1.5 border-l border-slate-200/80" : ""
      }`}
    >
      {folders.map((folder) => {
        const isExpanded = expandedFolders.has(folder.id);
        const isLoading = !!loadingParents[folder.id];
        const children = childrenByParent[folder.id] || [];
        const isActive =
          activeFolderId === folder.id || activeSection === folder.id;

        return (
          <div key={folder.id} className="flex flex-col">
            <div
              className={`group flex w-full items-center rounded-lg transition-colors ${
                isCollapsed
                  ? "justify-center px-2 py-2.5"
                  : "justify-between px-1.5 py-1.5"
              } ${
                isActive
                  ? "bg-teal-50 text-teal-800 font-medium"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-1">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={(e) => onToggleExpand(folder.id, e)}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700"
                    title={isExpanded ? "Collapse" : "Expand"}
                  >
                    {isLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin text-teal-600" />
                    ) : (
                      <ChevronRight
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isExpanded
                            ? "rotate-90 text-slate-600"
                            : "text-slate-400 group-hover:text-slate-600"
                        }`}
                      />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onFolderClick(folder.id)}
                  title={isCollapsed ? folder.name : undefined}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <Folder
                    className={`h-[17px] w-[17px] shrink-0 ${
                      isActive
                        ? "text-teal-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />

                  {!isCollapsed && (
                    <span className="truncate text-sm">
                      {folder.name}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* NESTED SUBFOLDERS */}
            {!isCollapsed && isExpanded && (
              <div>
                {isLoading && children.length === 0 ? (
                  <div className="py-1 pl-6 text-[11px] text-slate-400 italic">
                    Loading...
                  </div>
                ) : children.length > 0 ? (
                  <SidebarFolderTree
                    folders={children}
                    level={level + 1}
                    activeFolderId={activeFolderId}
                    activeSection={activeSection}
                    isCollapsed={isCollapsed}
                    expandedFolders={expandedFolders}
                    childrenByParent={childrenByParent}
                    loadingParents={loadingParents}
                    onToggleExpand={onToggleExpand}
                    onFolderClick={onFolderClick}
                  />
                ) : !isLoading ? (
                  <div className="py-1 pl-6 text-[11px] text-slate-400 italic">
                    No subfolders
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Sidebar({
  activeSection,
  onSelectSection,
  onSelectTag,
  onCreateFolderClick,
  onUpgradeClick,
}: SidebarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectUser);

  const folders = useAppSelector(selectFolders);
  const activeFolderId = useAppSelector(selectActiveFolderId);
  const foldersLoading = useAppSelector(selectFoldersLoading);

  const breadcrumb = useAppSelector(selectFolderBreadcrumb);
  const creating = useAppSelector(selectFolderCreating);
  const updating = useAppSelector(selectFolderUpdating);
  const deleting = useAppSelector(selectFolderDeleting);

  const categories = useAppSelector(selectDocumentCategories);
  const categoriesLoading = useAppSelector(selectDocumentCategoriesLoading);
  const sharedDocumentsTotal = useAppSelector(
    selectSharedDocumentsTotalElements,
  );

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFoldersOpen, setIsFoldersOpen] = useState(true);
  const [isTagsOpen, setIsTagsOpen] = useState(true);
  const [storageStats, setStorageStats] = useState<UserStorageStats | null>(null);

  // Nested Folders State
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [childrenByParent, setChildrenByParent] = useState<Record<string, FolderType[]>>({});
  const [loadingParents, setLoadingParents] = useState<Record<string, boolean>>({});

  const fetchSubfolders = useCallback(async (parentId: string) => {
    setLoadingParents((prev) => ({ ...prev, [parentId]: true }));
    try {
      const subfolders = await getFoldersApi(parentId);
      setChildrenByParent((prev) => ({ ...prev, [parentId]: subfolders }));
    } catch (err) {
      console.error("Failed to load subfolders:", err);
    } finally {
      setLoadingParents((prev) => ({ ...prev, [parentId]: false }));
    }
  }, []);

  const handleToggleExpandFolder = useCallback(
    (folderId: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      setExpandedFolders((prev) => {
        const next = new Set(prev);
        if (next.has(folderId)) {
          next.delete(folderId);
        } else {
          next.add(folderId);
          if (!childrenByParent[folderId]) {
            fetchSubfolders(folderId);
          }
        }
        return next;
      });
    },
    [childrenByParent, fetchSubfolders]
  );

  // Auto-expand parents in breadcrumb path when active folder changes
  useEffect(() => {
    if (breadcrumb && breadcrumb.length > 0) {
      breadcrumb.forEach((bFolder) => {
        setExpandedFolders((prev) => {
          if (!prev.has(bFolder.id)) {
            const next = new Set(prev);
            next.add(bFolder.id);
            if (!childrenByParent[bFolder.id]) {
              fetchSubfolders(bFolder.id);
            }
            return next;
          }
          return prev;
        });
      });
    }
  }, [breadcrumb, childrenByParent, fetchSubfolders]);

  // Refetch children of currently expanded folders if folder actions happen
  useEffect(() => {
    if (expandedFolders.size > 0) {
      expandedFolders.forEach((parentId) => {
        fetchSubfolders(parentId);
      });
    }
  }, [folders, creating, updating, deleting]);

  // ---------------------------------------------------------
  // LOAD DATA & STORAGE
  // ---------------------------------------------------------

  useEffect(() => {
    dispatch(fetchRootFolders());
    dispatch(fetchDocumentCategories());
    dispatch(
      fetchSharedDocuments({
        page: 0,
        size: 20,
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchUserStorageStats()
      .then((data) => setStorageStats(data))
      .catch(() => {});
  }, []);

  const primaryNav: NavItem[] = [
    {
      id: "all-files",
      label: "All Documents",
      icon: FileText,
    },
    {
      id: "shared",
      label: "Shared with Me",
      icon: Users,
      badge: sharedDocumentsTotal > 0 ? sharedDocumentsTotal : undefined,
    },
    {
      id: "recent",
      label: "Recent Activity",
      icon: Clock,
    },
    {
      id: "trash",
      label: "Trash",
      icon: Trash2,
    },
  ];

  if (user?.role === "ADMIN") {
    primaryNav.push({
      id: "admin-storage",
      label: "Admin Platform Pool",
      icon: Shield,
      path: "/admin",
    });
  }

  const categoryColors = [
    "bg-emerald-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-sky-500",
    "bg-violet-500",
    "bg-amber-500",
  ];

  const storageUsedMB = storageStats ? storageStats.usedBytes / (1024 * 1024) : 0;
  const storagePercentage = storageStats
    ? Math.min(100, storageStats.usagePercentage)
    : 0;

  // ---------------------------------------------------------
  // FOLDER CLICK
  // ---------------------------------------------------------

  const handleFolderClick = (folderId: string) => {
    dispatch(setActiveFolder(folderId));
    onSelectSection(folderId);
  };

  return (
    <aside
      className={`relative flex h-[calc(100vh-4rem)] flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* COLLAPSE BUTTON */}
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        className="absolute -right-3 top-5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:scale-105 hover:border-teal-300 hover:text-teal-700"
        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        <ChevronLeft
          className={`h-3.5 w-3.5 transition-transform duration-300 ${
            isCollapsed ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        {/* PRIMARY NAV */}
        <nav className="space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.path) {
                    navigate(item.path);
                  } else {
                    dispatch(setActiveFolder(null));
                    onSelectSection(item.id);
                  }
                }}
                title={isCollapsed ? item.label : undefined}
                className={`group flex w-full items-center rounded-lg transition-all duration-150 ${
                  isCollapsed
                    ? "justify-center px-2 py-2.5"
                    : "justify-between px-3 py-2.5"
                } ${
                  isActive
                    ? "bg-teal-700 text-white shadow-sm"
                    : item.id === "admin-storage"
                    ? "bg-teal-50 text-teal-800 hover:bg-teal-100 font-semibold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive
                        ? "text-white"
                        : item.id === "admin-storage"
                        ? "text-teal-700"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />

                  {!isCollapsed && (
                    <span className="truncate text-sm font-medium">
                      {item.label}
                    </span>
                  )}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`ml-2 min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold ${
                      isActive
                        ? "bg-teal-800 text-teal-100"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="my-5 border-t border-slate-100" />

        {/* FOLDERS */}
        <section>
          {!isCollapsed ? (
            <div className="mb-2 flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => setIsFoldersOpen((prev) => !prev)}
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-slate-700"
              >
                {isFoldersOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}

                <span>Folders</span>
              </button>

              <button
                type="button"
                onClick={onCreateFolderClick}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-700"
                title="New Folder"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mb-2 flex justify-center">
              <button
                type="button"
                onClick={onCreateFolderClick}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-700"
                title="New Folder"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}

          {(isFoldersOpen || isCollapsed) && (
            <div className="space-y-0.5">
              {foldersLoading ? (
                !isCollapsed && (
                  <div className="px-3 py-2 text-xs text-slate-400">
                    Loading folders...
                  </div>
                )
              ) : folders.length === 0 ? (
                !isCollapsed && (
                  <div className="px-3 py-2 text-xs text-slate-400">
                    No folders yet
                  </div>
                )
              ) : (
                <SidebarFolderTree
                  folders={folders}
                  activeFolderId={activeFolderId}
                  activeSection={activeSection}
                  isCollapsed={isCollapsed}
                  expandedFolders={expandedFolders}
                  childrenByParent={childrenByParent}
                  loadingParents={loadingParents}
                  onToggleExpand={handleToggleExpandFolder}
                  onFolderClick={handleFolderClick}
                />
              )}
            </div>
          )}
        </section>

        <div className="my-5 border-t border-slate-100" />

        {/* AI CATEGORIES */}
        <section>
          {!isCollapsed ? (
            <button
              type="button"
              onClick={() => setIsTagsOpen((prev) => !prev)}
              className="mb-2 flex w-full items-center gap-1.5 px-2 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-slate-700"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />

              <span className="flex-1">AI Categories</span>

              {isTagsOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <div className="mb-2 flex justify-center">
              <Sparkles className="h-4 w-4 text-teal-600" />
            </div>
          )}

          {(isTagsOpen || isCollapsed) && (
            <div className="space-y-0.5">
              {categoriesLoading
                ? !isCollapsed && (
                    <div className="px-3 py-2 text-xs text-slate-400">
                      Loading categories...
                    </div>
                  )
                : categories.length === 0
                  ? !isCollapsed && (
                      <div className="px-3 py-2 text-xs text-slate-400">
                        No categories yet
                      </div>
                    )
                  : categories.map((category, index) => (
                      <button
                        key={category.category}
                        type="button"
                        onClick={() => onSelectTag?.(category.category)}
                        title={isCollapsed ? category.category : undefined}
                        className={`flex w-full items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 ${
                          isCollapsed
                            ? "justify-center px-2 py-2.5"
                            : "justify-between px-3 py-2"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              categoryColors[index % categoryColors.length]
                            }`}
                          />

                          {!isCollapsed && (
                            <span className="truncate text-sm">
                              {category.category}
                            </span>
                          )}
                        </div>

                        {!isCollapsed && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                            {category.count}
                          </span>
                        )}
                      </button>
                    ))}
            </div>
          )}
        </section>
      </div>

      {/* STORAGE METER */}
      <div className="border-t border-slate-200 bg-slate-50/70 p-3">
        {!isCollapsed ? (
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-teal-700" />

                <span className="text-xs font-semibold text-slate-700">
                  Storage
                </span>
              </div>

              <span className="text-[11px] font-medium text-slate-500">
                {storageUsedMB < 1024
                  ? `${storageUsedMB.toFixed(1)} MB`
                  : `${(storageUsedMB / 1024).toFixed(2)} GB`}{" "}
                / 1.0 GB
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-700 transition-all duration-500"
                style={{
                  width: `${Math.max(storagePercentage, 2)}%`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (onUpgradeClick) {
                  onUpgradeClick();
                } else {
                  navigate("/profile");
                }
              }}
              className="mt-3 w-full rounded-lg border border-teal-200 bg-teal-50 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100"
            >
              Manage Storage
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => navigate("/profile")}
            title={`${storagePercentage.toFixed(1)}% storage used (1 GB limit)`}
            className="flex w-full flex-col items-center gap-1 rounded-lg py-2 transition-colors hover:bg-white"
          >
            <HardDrive className="h-5 w-5 text-teal-700" />

            <span className="text-[10px] font-bold text-slate-600">
              {storagePercentage.toFixed(0)}%
            </span>
          </button>
        )}
      </div>
    </aside>
  );
}
