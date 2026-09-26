import { ChevronRight, Folder, Home } from "lucide-react";

import { useAppDispatch } from "../../redux/hooks";
import {
  fetchFolderPath,
  setActiveFolder,
} from "../../redux/features/folders/folderSlice";

import type { Folder as FolderType } from "../../redux/features/folders/folderTypes";

interface FolderBreadcrumbProps {
  breadcrumb: FolderType[];
}

const FolderBreadcrumb = ({
  breadcrumb,
}: FolderBreadcrumbProps) => {
  const dispatch = useAppDispatch();

  const handleRootClick = () => {
    dispatch(setActiveFolder(null));
  };

  const handleFolderClick = (folderId: string) => {
    dispatch(setActiveFolder(folderId));
    dispatch(fetchFolderPath(folderId));
  };

  return (
    <nav
      aria-label="Folder breadcrumb"
      className="flex items-center gap-1.5 text-sm"
    >
      {/* Root */}
      <button
        type="button"
        onClick={handleRootClick}
        className="
          flex
          items-center
          gap-1.5
          rounded-lg
          px-2
          py-1.5
          text-slate-500
          transition-colors
          hover:bg-teal-50
          hover:text-teal-600
        "
      >
        <Home className="h-4 w-4" />
        <span>All Documents</span>
      </button>

      {/* Folder path */}
      {breadcrumb.map((folder, index) => {
        const isLast = index === breadcrumb.length - 1;

        return (
          <div
            key={folder.id}
            className="flex items-center gap-1.5"
          >
            <ChevronRight className="h-4 w-4 text-slate-300" />

            {isLast ? (
              <div
                className="
                  flex
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-teal-50
                  px-2
                  py-1.5
                  font-medium
                  text-teal-700
                "
              >
                <Folder className="h-4 w-4" />

                <span className="max-w-40 truncate">
                  {folder.name}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleFolderClick(folder.id)}
                className="
                  flex
                  items-center
                  gap-1.5
                  rounded-lg
                  px-2
                  py-1.5
                  text-slate-500
                  transition-colors
                  hover:bg-teal-50
                  hover:text-teal-600
                "
              >
                <Folder className="h-4 w-4" />

                <span className="max-w-40 truncate">
                  {folder.name}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default FolderBreadcrumb;