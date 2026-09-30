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
  Menu,
  X,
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
  fetchFolderPath,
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
import {
  fetchUserStorageStats,
  type UserStorageStats,
} from "../../services/userService";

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
  isTrash?: boolean;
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
        level > 0 ? "ml-3.5 pl-2 border-l border-slate-200/90" : ""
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
              className={`group relative flex w-full items-center rounded-lg transition-all duration-150 ${
                isCollapsed
                  ? "justify-center px-2 py-2"
                  : "justify-between px-2 py-1.5"
              } ${
                isActive
                  ? "bg-teal-50/90 text-teal-800 font-semibold shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={(e) => onToggleExpand(folder.id, e)}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700"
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
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? "text-teal-600 fill-teal-100/50"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />

                  {!isCollapsed && (
                    <span className="truncate text-xs font-medium">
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
                  <div className="py-1 pl-7 text-[11px] text-slate-400 italic">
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
                  <div className="py-1 pl-7 text-[11px] text-slate-400 italic">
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
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isFoldersOpen, setIsFoldersOpen] = useState(true);
  const [isTagsOpen, setIsTagsOpen] = useState(true);
  const [storageStats, setStorageStats] = useState<UserStorageStats | null>(
    null,
  );

  // Nested Folders State
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(),
  );
  const [childrenByParent, setChildrenByParent] = useState<
    Record<string, FolderType[]>
  >({});
  const [loadingParents, setLoadingParents] = useState<Record<string, boolean>>(
    {},
  );

  // Auto-collapse sidebar on smaller screens (tablets)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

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
    [childrenByParent, fetchSubfolders],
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
      isTrash: true,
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

  const storageUsedMB = storageStats
    ? storageStats.usedBytes / (1024 * 1024)
    : 0;
  const storagePercentage = storageStats
    ? Math.min(100, storageStats.usagePercentage)
    : 0;

  // ---------------------------------------------------------
  // FOLDER CLICK
  // ---------------------------------------------------------

  const handleFolderClick = (folderId: string) => {
    dispatch(setActiveFolder(folderId));
    dispatch(fetchFolderPath(folderId));
    onSelectSection(folderId);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* MOBILE BACKDROP */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* MOBILE TOGGLE FLOATING BUTTON */}
      <button
        type="button"
        onClick={() => setIsMobileOpen((prev) => !prev)}
        className="fixed bottom-4 left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-white shadow-lg transition-transform hover:scale-105 active:scale-95 md:hidden"
        aria-label="Toggle Navigation"
      >
        {isMobileOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full flex-col border-r border-slate-200/90 bg-white transition-all duration-300 ease-in-out md:static md:h-[calc(100vh-4rem)] ${
          isMobileOpen
            ? "translate-x-0 w-64"
            : "-translate-x-full md:translate-x-0"
        } ${isCollapsed ? "md:w-16 lg:w-20" : "md:w-60 lg:w-64"}`}
      >
        {/* DESKTOP COLLAPSE BUTTON */}
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          className="hidden md:flex absolute -right-3 top-5 z-20 h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-2xs transition-all hover:scale-105 hover:border-teal-300 hover:text-teal-700"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <ChevronLeft
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              isCollapsed ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* NAVIGATION CONTENT AREA */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 scrollbar-thin scrollbar-thumb-slate-200">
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
                    setIsMobileOpen(false);
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center rounded-xl transition-all duration-150 ${
                    isCollapsed
                      ? "justify-center px-2 py-2.5"
                      : "justify-between px-3 py-2"
                  } ${
                    isActive
                      ? item.isTrash
                        ? "bg-red-100 text-red-600 shadow-sm font-semibold"
                        : "bg-teal-700 text-white shadow-sm font-semibold"
                      : item.id === "admin-storage"
                        ? "bg-teal-50 text-teal-800 hover:bg-teal-100/80 font-semibold"
                        : item.isTrash
                          ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                        item.isTrash
                          ? "text-red-600"
                          : isActive
                            ? "text-white"
                            : item.id === "admin-storage"
                              ? "text-teal-700"
                              : "text-slate-400 group-hover:text-slate-700"
                      }`}
                    />

                    {!isCollapsed && (
                      <span className="truncate text-xs font-medium">
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!isCollapsed && item.badge && (
                    <span
                      className={`ml-2 min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold ${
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

          <div className="my-4 border-t border-slate-100" />

          {/* FOLDERS SECTION */}
          <section>
            {!isCollapsed ? (
              <div className="mb-1.5 flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={() => setIsFoldersOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 transition-colors hover:text-slate-700"
                >
                  {isFoldersOpen ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}

                  <span>Folders</span>
                </button>

                <button
                  type="button"
                  onClick={onCreateFolderClick}
                  className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-700"
                  title="New Folder"
                >
                  <Plus className="h-3.5 w-3.5" />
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

          <div className="my-4 border-t border-slate-100" />

          {/* AI CATEGORIES */}
          <section>
            {!isCollapsed ? (
              <button
                type="button"
                onClick={() => setIsTagsOpen((prev) => !prev)}
                className="mb-1.5 flex w-full items-center gap-1.5 px-2 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400 transition-colors hover:text-slate-700"
              >
                <Sparkles className="h-3 w-3 text-teal-600" />

                <span className="flex-1">AI Categories</span>

                {isTagsOpen ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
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
                          onClick={() => {
                            onSelectTag?.(category.category);
                            setIsMobileOpen(false);
                          }}
                          title={isCollapsed ? category.category : undefined}
                          className={`flex w-full items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 ${
                            isCollapsed
                              ? "justify-center px-2 py-2"
                              : "justify-between px-2.5 py-1.5"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                categoryColors[index % categoryColors.length]
                              }`}
                            />

                            {!isCollapsed && (
                              <span className="truncate text-xs font-medium">
                                {category.category}
                              </span>
                            )}
                          </div>

                          {!isCollapsed && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-400">
                              {category.count}
                            </span>
                          )}
                        </button>
                      ))}
              </div>
            )}
          </section>
        </div>

        {/* STORAGE METER FOOTER */}
        <div className="border-t border-slate-200/80 bg-slate-50/50 p-2.5">
          {!isCollapsed ? (
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5 text-teal-700" />

                  <span className="text-xs font-semibold text-slate-700">
                    Storage
                  </span>
                </div>

                <span className="text-[10px] font-medium text-slate-500">
                  {storageUsedMB < 1024
                    ? `${storageUsedMB.toFixed(1)} MB`
                    : `${(storageUsedMB / 1024).toFixed(2)} GB`}{" "}
                  / 1 GB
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
                  setIsMobileOpen(false);
                }}
                className="mt-2.5 w-full rounded-lg border border-teal-200 bg-teal-50 py-1 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100"
              >
                Manage Storage
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title={`${storagePercentage.toFixed(1)}% storage used (1 GB limit)`}
              className="flex w-full flex-col items-center gap-1 rounded-lg py-1.5 transition-colors hover:bg-white"
            >
              <HardDrive className="h-4 w-4 text-teal-700" />

              <span className="text-[9px] font-bold text-slate-600">
                {storagePercentage.toFixed(0)}%
              </span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
