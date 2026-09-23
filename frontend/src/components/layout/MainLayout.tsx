import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import {
  Upload,
  Sparkles,
  X,
  FileText,
  Grid,
  List,
  Plus,
} from "lucide-react";

interface MainLayoutProps {
  children?: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [activeSection, setActiveSection] = useState<string>("all-files");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  const handleSelectSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setSelectedTag(null);
  };

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);
  };

  const handleCreateFolder = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const folderName = newFolderName.trim();

    if (!folderName) {
      return;
    }

    // TODO: Connect with Spring Boot API
    // POST /api/v1/folders
    console.log("Creating folder:", folderName);

    setNewFolderName("");
    setIsFolderModalOpen(false);
  };

  const handleLogout = () => {
    console.log("Logging out...");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800 antialiased">
      {/* GLOBAL NAVBAR */}
      <Navbar
        onSearch={setSearchQuery}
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
          onUpgradeClick={() =>
            alert("Storage upgrade requested.")
          }
        />

        {/* CONTENT */}
        <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* HEADER ACTION BAR */}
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
                    onClick={() => setSelectedTag(null)}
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

          {/* PAGE CONTENT */}
          <div className="min-h-[60vh]">
            {children ? (
              children
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                  <FileText className="h-6 w-6" />
                </div>

                <h3 className="text-base font-semibold text-slate-800">
                  No documents displayed
                </h3>

                <p className="mx-auto mt-1 mb-4 max-w-sm text-xs text-slate-500">
                  Upload your first file to test Cloudinary storage and
                  automated FastAPI keyword categorization.
                </p>

                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-teal-800"
                >
                  Upload Document
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* CREATE FOLDER MODAL */}
      {isFolderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                New Folder
              </h3>

              <button
                type="button"
                onClick={() => setIsFolderModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateFolder}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Folder Name
                </label>

                <input
                  type="text"
                  value={newFolderName}
                  onChange={(event) =>
                    setNewFolderName(event.target.value)
                  }
                  placeholder="e.g., Financial Reports 2026"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  autoFocus
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewFolderName("");
                    setIsFolderModalOpen(false);
                  }}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-teal-800"
                >
                  Create Directory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-teal-700" />

                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Upload to Zen Store
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="group mt-4 cursor-pointer rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/40 p-8 text-center transition-colors hover:bg-teal-50">
              <Upload className="mx-auto mb-2 h-8 w-8 text-teal-600 transition-transform group-hover:-translate-y-1" />

              <p className="text-sm font-semibold text-slate-800">
                Drag and drop files here, or{" "}
                <span className="text-teal-700 underline">
                  browse
                </span>
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Supports PDF, DOCX, TXT, images up to 10 MB.
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-200/60 bg-slate-50 p-3 text-xs text-slate-600">
              <Sparkles className="h-4 w-4 shrink-0 text-teal-600" />

              <span>
                Uploaded files will automatically trigger background
                FastAPI extraction for categories and tags.
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
