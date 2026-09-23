import {
  FileText,
  File,
  Image,
  FileSpreadsheet,
  Clock3,
  HardDrive,
  Folder,
  ArrowUpRight,
  MoreHorizontal,
  Sparkles,
} from "lucide-react";

interface DashboardProps {
  viewMode?: "grid" | "list";
  searchQuery?: string;
  activeSection?: string;
  selectedTag?: string | null;
}

const documents = [
  {
    id: 1,
    name: "Project Requirements.pdf",
    type: "PDF",
    size: "2.4 MB",
    modified: "Today, 10:42 AM",
    category: "Projects",
    icon: FileText,
  },
  {
    id: 2,
    name: "Financial Report 2026.xlsx",
    type: "Excel",
    size: "1.8 MB",
    modified: "Yesterday, 4:20 PM",
    category: "Finance",
    icon: FileSpreadsheet,
  },
  {
    id: 3,
    name: "Architecture Diagram.png",
    type: "Image",
    size: "4.1 MB",
    modified: "Sep 21, 2026",
    category: "Projects",
    icon: Image,
  },
  {
    id: 4,
    name: "Meeting Notes.docx",
    type: "Document",
    size: "842 KB",
    modified: "Sep 20, 2026",
    category: "Meetings",
    icon: File,
  },
];

const Dashboard = ({
  viewMode = "grid",
  searchQuery = "",
  activeSection = "all-files",
  selectedTag = null,
}: DashboardProps) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDocuments = documents.filter((document) => {
    const matchesSearch =
      !normalizedQuery ||
      document.name.toLowerCase().includes(normalizedQuery) ||
      document.category.toLowerCase().includes(normalizedQuery) ||
      document.type.toLowerCase().includes(normalizedQuery);

    const matchesTag =
      !selectedTag ||
      document.category.toLowerCase() === selectedTag.toLowerCase();

    return matchesSearch && matchesTag;
  });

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

          <p className="mt-1 text-2xl font-bold text-slate-900">24</p>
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

          <p className="mt-1 text-2xl font-bold text-slate-900">8</p>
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

          <p className="mt-1 text-2xl font-bold text-slate-900">4</p>
        </div>

        {/* STORAGE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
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

      {/* DOCUMENTS */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-slate-900">
              {selectedTag
                ? `${selectedTag} Documents`
                : activeSection === "recent"
                  ? "Recent Documents"
                  : activeSection === "shared"
                    ? "Shared with Me"
                    : activeSection === "trash"
                      ? "Trash"
                      : "Recent Documents"}
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              {searchQuery
                ? `Showing results for "${searchQuery}"`
                : "Your latest files and documents"}
            </p>
          </div>

          <button
            type="button"
            className="text-xs font-semibold text-teal-700 transition-colors hover:text-teal-800"
          >
            View all
          </button>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <FileText className="h-6 w-6" />
            </div>

            <h4 className="mt-3 text-sm font-semibold text-slate-800">
              No documents found
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your search or category filter.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <div className="divide-y divide-slate-100">
            {filteredDocuments.map((document) => {
              const Icon = document.icon;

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
                      <span>{document.type}</span>
                      <span>•</span>
                      <span>{document.size}</span>
                      <span>•</span>
                      <span>{document.modified}</span>
                    </div>
                  </div>

                  <span className="hidden rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500 sm:inline-flex">
                    {document.category}
                  </span>

                  <button
                    type="button"
                    title="More options"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDocuments.map((document) => {
              const Icon = document.icon;

              return (
                <div
                  key={document.id}
                  className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-5 w-5" />
                    </div>

                    <button
                      type="button"
                      title="More options"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>

                  <h4 className="mt-4 truncate text-sm font-semibold text-slate-800">
                    {document.name}
                  </h4>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {document.type} • {document.size}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                      {document.category}
                    </span>

                    <span className="text-[10px] text-slate-400">
                      {document.modified}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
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
    </div>
  );
};

export default Dashboard;
