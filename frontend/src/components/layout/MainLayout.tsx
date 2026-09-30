import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import { X, Grid, List, Plus } from "lucide-react";

import ToastContainer from "../ui/ToastContainer";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { selectToasts } from "../../redux/features/toast/toastSelectors";
import { removeToast } from "../../redux/features/toast/toastSlice";

import CreateFolderModal from "../folders/CreateFolderModal";
import UploadDocumentModal from "../documents/UploadDocumentModal";

import type { DocumentSearchScope } from "../../redux/features/documents/documentTypes";

import { selectActiveFolderId } from "../../redux/features/folders/folderSelectors";

export default function MainLayout() {
  const dispatch = useAppDispatch();
  const location = useLocation();

  const isDashboard =
    location.pathname === "/" || location.pathname === "/dashboard";

  const [activeSection, setActiveSection] = useState<string>("all-files");

  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");

  const [searchScope, setSearchScope] = useState<DocumentSearchScope>("ALL");

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);

  const toasts = useAppSelector(selectToasts);

  const activeFolderId = useAppSelector(selectActiveFolderId);

  // ---------------------------------------------------------
  // TOAST
  // ---------------------------------------------------------

  const handleCloseToast = (id: string) => {
    dispatch(removeToast(id));
  };

  // ---------------------------------------------------------
  // SECTION NAVIGATION
  // ---------------------------------------------------------

  const handleSelectSection = (sectionId: string) => {
    setActiveSection(sectionId);

    // Clear category/search state when changing sections.
    setSelectedTag(null);
    setSearchQuery("");
    setSearchScope("ALL");
  };

  // ---------------------------------------------------------
  // CATEGORY FILTER
  // ---------------------------------------------------------

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);

    // A category selection should not retain an old text search.
    setSearchQuery("");
    setSearchScope("ALL");
  };

  // ---------------------------------------------------------
  // LOGOUT
  // ---------------------------------------------------------

  const handleLogout = () => {
    console.log("Logging out...");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800 antialiased">
      {/* GLOBAL NAVBAR */}
      <Navbar
        searchQuery={searchQuery}
        searchScope={searchScope}
        onSearch={setSearchQuery}
        onSearchScopeChange={setSearchScope}
        onUploadClick={() => setIsUploadModalOpen(true)}
        onCreateFolderClick={() => setIsFolderModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* MAIN AREA */}
      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <Sidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onSelectTag={handleSelectTag}
          onCreateFolderClick={() => setIsFolderModalOpen(true)}
          onUpgradeClick={() => alert("Storage upgrade requested.")}
        />

        {/* CONTENT */}
        <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* DASHBOARD HEADER ACTION BAR */}
          {isDashboard && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5">
              {/* TITLE */}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold capitalize text-slate-900">
                    {selectedTag
                      ? `Tag: ${selectedTag}`
                      : activeSection.replace("-", " ")}
                  </h1>

                  {selectedTag && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTag(null);
                        setSearchQuery("");
                        setSearchScope("ALL");
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 transition-colors hover:bg-slate-200"
                    >
                      <span>Clear Filter</span>

                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {searchQuery
                    ? `Filtering results for "${searchQuery}"`
                    : activeSection === "shared"
                      ? "Documents that other users have shared with you"
                      : "Manage, organize, and inspect your documents securely"}
                </p>
              </div>

              {/* VIEW SWITCHER */}
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-200/60 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`rounded-lg p-1.5 transition-colors ${
                      viewMode === "grid"
                        ? "bg-white font-semibold text-teal-800 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                    title="Grid View"
                  >
                    <Grid className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`rounded-lg p-1.5 transition-colors ${
                      viewMode === "list"
                        ? "bg-white font-semibold text-teal-800 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                    title="List View"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" />

                  <span>Add New</span>
                </button>
              </div>
            </div>
          )}

          {/* PAGE CONTENT */}
          <div className="min-h-[60vh]">
            <Outlet
              context={{
                activeSection,
                searchQuery,
                searchScope,
                selectedTag,
              }}
            />
          </div>
        </main>
      </div>

      {/* CREATE FOLDER MODAL */}
      <CreateFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
      />

      {/* UPLOAD DOCUMENT MODAL */}
      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        activeFolderId={activeFolderId}
        onClose={() => setIsUploadModalOpen(false)}
      />

      {/* GLOBAL TOASTS */}
      <ToastContainer toasts={toasts} onClose={handleCloseToast} />
    </div>
  );
}
