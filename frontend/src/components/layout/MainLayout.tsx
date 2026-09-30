import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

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

  const [activeSection, setActiveSection] = useState<string>("all-files");

  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");

  const [searchScope, setSearchScope] = useState<DocumentSearchScope>("ALL");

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
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* GLOBAL NAVBAR */}
        <Navbar
          searchQuery={searchQuery}
          searchScope={searchScope}
          onSearch={setSearchQuery}
          onSearchScopeChange={setSearchScope}
          onLogout={handleLogout}
        />

        {/* MAIN APPLICATION BODY */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* SIDEBAR */}
          <Sidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            onSelectTag={handleSelectTag}
            onCreateFolderClick={() => setIsFolderModalOpen(true)}
            onUpgradeClick={() => alert("Storage upgrade requested.")}
          />

          {/* DASHBOARD & OUTLET CONTENT AREA */}
          <main className="flex-1 overflow-hidden p-4 sm:p-6 lg:p-8">
            <div className="h-full w-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300">
              <Outlet
                context={{
                  activeSection,
                  searchQuery,
                  searchScope,
                  selectedTag,
                  onUploadClick: () => setIsUploadModalOpen(true),
                  onClearFilter: () => {
                    setSelectedTag(null);
                    setSearchQuery("");
                    setSearchScope("ALL");
                  },
                }}
              />
            </div>
          </main>
        </div>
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