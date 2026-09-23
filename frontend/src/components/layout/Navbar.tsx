import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Upload,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  Shield,
  FolderPlus,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { logout } from "../../redux/features/auth/authSlice";
import { selectUser } from "../../redux/features/auth/authSelectors";

interface UserProfile {
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  avatarUrl?: string;
}

interface NavbarProps {
  user?: UserProfile;
  onSearch?: (query: string) => void;
  onUploadClick?: () => void;
  onCreateFolderClick?: () => void;
  onLogout?: () => void;
}

export default function Navbar({
  user: propUser,
  onSearch,
  onUploadClick,
  onCreateFolderClick,
  onLogout: propOnLogout,
}: NavbarProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Get logged-in user from Redux store or fallback to default
  const reduxUser = useAppSelector(selectUser);

  const user: UserProfile = propUser || {
    name: reduxUser?.name || "Zaheer Khan Pathan",
    email: reduxUser?.email || "zaheer@zenstore.com",
    role: (reduxUser?.role as "USER" | "ADMIN") || "ADMIN",
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notificationsCount] = useState(3);

  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K search focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchQuery(value);
    onSearch?.(value);
  };

  // Sign out handler triggering Redux auth reset
  const handleSignOut = () => {
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);

    dispatch(logout());

    if (propOnLogout) {
      propOnLogout();
    }

    navigate("/login", { replace: true });
  };

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white">
      <div className="h-full px-4 sm:px-6">
        <div className="flex h-full items-center gap-4">
          {/* BRAND */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="w-10 h-10 p-1 rounded-xl flex items-center justify-center text-white shadow-md shadow-[#008080]/20 overflow-hidden">
              <img src="zenstore-logo-removebg-preview.png" alt="Zen Store" />
            </div>

            <div className="hidden sm:block leading-none">
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-xl font-bold tracking-tight text-slate-900">
                  Zen Store
                </span>

                <span className="rounded-full border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-teal-700">
                  v1.0
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium text-slate-400">
                Personal Knowledge Repository
              </p>
            </div>
          </div>

          {/* SEARCH BAR */}
          <div className="hidden min-w-0 flex-1 md:flex">
            <div className="relative mx-auto w-full max-w-2xl">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search documents, tags, or keywords..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-16 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              />

              <kbd className="absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 shadow-sm lg:block">
                ⌘ K
              </kbd>
            </div>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {/* AI STATUS */}
            <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
              </span>

              <Sparkles className="h-3.5 w-3.5 text-teal-700" />

              <span className="text-[11px] font-semibold text-teal-800">
                AI Active
              </span>
            </div>

            {/* UPLOAD */}
            <button
              type="button"
              onClick={onUploadClick}
              className="flex h-9 items-center gap-2 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 active:bg-teal-900 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden lg:inline">Upload</span>
            </button>

            {/* CREATE FOLDER */}
            <button
              type="button"
              onClick={onCreateFolderClick}
              title="Create Folder"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700 sm:flex cursor-pointer"
            >
              <FolderPlus className="h-4 w-4" />
            </button>

            {/* NOTIFICATIONS */}
            <button
              type="button"
              title="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" />

              {notificationsCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600 ring-2 ring-white" />
                </span>
              )}
            </button>

            {/* DIVIDER */}
            <div className="mx-1 hidden h-7 w-px bg-slate-200 sm:block" />

            {/* PROFILE MENU */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className="flex h-10 items-center gap-2 rounded-lg px-1.5 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-[11px] font-bold text-white">
                    {initials}
                  </div>
                )}

                <div className="hidden text-left lg:block">
                  <p className="max-w-[110px] truncate text-xs font-semibold text-slate-800">
                    {user.name}
                  </p>

                  <p className="text-[10px] font-medium text-slate-400">
                    {user.role}
                  </p>
                </div>

                <ChevronDown
                  className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform lg:block ${
                    isProfileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* PROFILE DROPDOWN */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg z-50">
                  {/* User Info */}
                  <div className="border-b border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white">
                          {initials}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-slate-500">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1">
                      <Shield className="h-3 w-3 text-teal-600" />

                      <span className="text-[10px] font-semibold text-slate-600">
                        {user.role} Account
                      </span>
                    </div>
                  </div>

                  {/* Account Links */}
                  <div className="p-1.5">
                    <a
                      href="#profile"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-teal-800"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Your Profile</span>
                    </a>

                    <a
                      href="#settings"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-teal-800"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      <span>Settings & Storage</span>
                    </a>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* MOBILE MENU TOGGLE */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 md:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {isMobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm md:hidden">
          {/* Mobile Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search documents..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          {/* Mobile User Details */}
          <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user.name}
              </p>

              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          {/* Mobile Actions */}
          <div className="mt-4 space-y-1 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onUploadClick?.();
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
            >
              <Upload className="h-4 w-4 text-teal-700" />
              <span>Upload Document</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onCreateFolderClick?.();
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <FolderPlus className="h-4 w-4 text-slate-500" />
              <span>Create New Folder</span>
            </button>

            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Bell className="h-4 w-4 text-slate-500" />
              <span>Notifications</span>

              {notificationsCount > 0 && (
                <span className="ml-auto rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                  {notificationsCount}
                </span>
              )}
            </button>

            <a
              href="#profile"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <User className="h-4 w-4 text-slate-500" />
              <span>Your Profile</span>
            </a>

            <a
              href="#settings"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Settings & Storage</span>
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
