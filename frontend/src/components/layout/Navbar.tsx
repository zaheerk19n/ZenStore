import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  Shield,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { logout } from "../../redux/features/auth/authSlice";
import { selectUser } from "../../redux/features/auth/authSelectors";
import {
  selectNotifications,
  selectUnreadNotificationCount,
} from "../../redux/features/notifications/notificationSelectors";

import {
  fetchNotifications,
  markNotificationAsReadAsync,
  markAllNotificationsAsReadAsync,
} from "../../redux/features/notifications/notificationSlice";

import type { DocumentSearchScope } from "../../redux/features/documents/documentTypes";

interface NavbarProps {
  searchQuery?: string;
  searchScope?: DocumentSearchScope;
  onSearch?: (query: string) => void;
  onSearchScopeChange?: (scope: DocumentSearchScope) => void;
  onLogout?: () => void;
}

export default function Navbar({
  searchQuery: propSearchQuery = "",
  searchScope: propSearchScope = "ALL",
  onSearch,
  onSearchScopeChange,
  onLogout: propOnLogout,
}: NavbarProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const reduxUser = useAppSelector(selectUser);

  const user = {
    name: reduxUser?.name || "User",
    email: reduxUser?.email || "",
    role: reduxUser?.role || "USER",
  };

  const [searchQuery, setSearchQuery] = useState(propSearchQuery);
  const [searchScope, setSearchScope] =
    useState<DocumentSearchScope>(propSearchScope);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notifications = useAppSelector(selectNotifications);
  const notificationsCount = useAppSelector(selectUnreadNotificationCount);

  const previousNotificationIds = useRef<Set<string> | null>(null);
  const notificationSoundRef = useRef<HTMLAudioElement | null>(null);

  const notificationRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      dispatch(fetchNotifications());
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [dispatch]);

  // Initialize and unlock notification sound
  useEffect(() => {
    const audio = new Audio("/notification.mp3");

    audio.preload = "auto";
    audio.volume = 0.5;

    notificationSoundRef.current = audio;

    const unlockAudio = () => {
      audio
        .play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;

          console.log("🔓 Notification audio unlocked");

          window.removeEventListener("click", unlockAudio);
          window.removeEventListener("keydown", unlockAudio);
        })
        .catch(() => {
          // Browser has not allowed audio yet.
        });
    };

    window.addEventListener("click", unlockAudio);
    window.addEventListener("keydown", unlockAudio);

    return () => {
      audio.pause();
      notificationSoundRef.current = null;

      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  // Detect newly received notifications
  useEffect(() => {
    const currentIds = new Set(
      notifications.map((notification) => notification.id),
    );

    // First API response: establish baseline.
    if (previousNotificationIds.current === null) {
      previousNotificationIds.current = currentIds;
      return;
    }

    const previousIds = previousNotificationIds.current;

    const hasNewNotification = notifications.some(
      (notification) => !previousIds.has(notification.id),
    );

    if (hasNewNotification) {
      console.log("🔔 New notification received");

      const audio = notificationSoundRef.current;

      if (!audio) {
        console.error("🔇 Notification audio is not initialized");
        previousNotificationIds.current = currentIds;
        return;
      }

      audio.currentTime = 0;

      audio
        .play()
        .then(() => {
          console.log("🔊 Notification sound played");
        })
        .catch((error) => {
          console.error("🔇 Notification sound blocked:", error);
        });
    }

    previousNotificationIds.current = currentIds;
  }, [notifications]);

  // Keep local search synchronized with parent
  useEffect(() => {
    setSearchQuery(propSearchQuery);
  }, [propSearchQuery]);

  useEffect(() => {
    setSearchScope(propSearchScope);
  }, [propSearchScope]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Ctrl + K / Cmd + K
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    setSearchQuery(value);
    onSearch?.(value);
  };

  const handleSearchScopeChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const scope = event.target.value as DocumentSearchScope;

    setSearchScope(scope);
    onSearchScopeChange?.(scope);
  };

  const handleNotificationClick = (id: string) => {
    dispatch(markNotificationAsReadAsync(id));
  };

  const handleMarkAllNotificationsRead = () => {
    dispatch(markAllNotificationsAsReadAsync());
  };

  const handleProfile = () => {
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/profile");
  };

  const handleSignOut = () => {
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);

    dispatch(logout());

    propOnLogout?.();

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
    <header className="sticky top-0 z-40 h-18 border-b border-slate-200 bg-white">
      <div className="h-full px-4 sm:px-6">
        <div className="flex h-full items-center gap-4">
          {/* BRAND */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl p-1 text-white shadow-md shadow-[#008080]/20">
              <img src="/zenstore-logo-removebg-preview.png" alt="Zen Store" />
            </div>

            <div className="hidden leading-none sm:block">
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

          {/* SEARCH (ENHANCED & SMALLER) */}
          <div className="hidden min-w-0 flex-1 md:flex">
            <div className="relative mx-auto flex w-full max-w-xl">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />

                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search documents, tags, or keywords..."
                  className="h-9 w-full rounded-l-lg border border-r-0 border-slate-200 bg-slate-50/80 pl-9 pr-14 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                />

                <kbd className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-400 shadow-2xs lg:block">
                  {navigator.platform.toLowerCase().includes("mac")
                    ? "⌘ K"
                    : "Ctrl K"}
                </kbd>
              </div>

              <select
                value={searchScope}
                onChange={handleSearchScopeChange}
                aria-label="Search scope"
                className="h-9 rounded-r-lg border border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-600 outline-none transition-colors hover:bg-slate-200/80 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15"
              >
                <option value="ALL">All</option>
                <option value="OWNED">Owned</option>
                <option value="SHARED">Shared</option>
              </select>
            </div>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {/* AI STATUS */}
            <div className="hidden items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1.5 xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
              </span>

              <Sparkles className="h-3.5 w-3.5 text-teal-700" />

              <span className="text-[11px] font-semibold text-teal-800">
                AI Active
              </span>
            </div>

            {/* NOTIFICATIONS */}
            <div ref={notificationRef} className="relative">
              <button
                type="button"
                title="Notifications"
                onClick={() => setIsNotificationsOpen((previous) => !previous)}
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              >
                <Bell className="h-[18px] w-[18px]" />

                {notificationsCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600 ring-2 ring-white" />
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Notifications
                      </h3>

                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {notificationsCount} unread
                      </p>
                    </div>

                    {notificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllNotificationsRead}
                        className="text-[11px] font-semibold text-teal-700 hover:text-teal-800"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Notification list */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-10 text-center">
                        <Bell className="mx-auto h-7 w-7 text-slate-300" />

                        <p className="mt-2 text-sm font-medium text-slate-600">
                          No notifications
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          You're all caught up.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() =>
                            handleNotificationClick(notification.id)
                          }
                          className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition-colors ${
                            notification.isRead
                              ? "bg-white hover:bg-slate-50"
                              : "bg-teal-50/40 hover:bg-teal-50"
                          }`}
                        >
                          {!notification.isRead && (
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                          )}

                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50">
                            <Bell className="h-4 w-4 text-teal-700" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800">
                              {notification.title}
                            </p>

                            <p className="mt-0.5 text-xs leading-5 text-slate-500">
                              {notification.message}
                            </p>

                            {/* Actor details for shared documents */}
                            {notification.type === "DOCUMENT_SHARED" &&
                              (notification.actorName ||
                                notification.actorEmail) && (
                                <div className="mt-1.5 rounded-md bg-slate-50 px-2 py-1.5">
                                  {notification.actorName && (
                                    <p className="text-[10px] font-semibold text-slate-600">
                                      Shared by: {notification.actorName}
                                    </p>
                                  )}

                                  {notification.actorEmail && (
                                    <p className="truncate text-[10px] text-slate-400">
                                      {notification.actorEmail}
                                    </p>
                                  )}
                                </div>
                              )}

                            <p className="mt-1 text-[10px] text-slate-400">
                              {new Date(
                                notification.createdAt,
                              ).toLocaleString()}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* DIVIDER */}
            <div className="mx-1 hidden h-7 w-px bg-slate-200 sm:block" />

            {/* PROFILE */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((previous) => !previous)}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-lg px-1.5 transition-colors hover:bg-slate-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-[11px] font-bold text-white">
                  {initials}
                </div>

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
                <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-[11px] font-bold text-white">
                        {initials}
                      </div>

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

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={handleProfile}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-teal-800"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Your Profile</span>
                    </button>

                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-400"
                    >
                      <Settings className="h-4 w-4 text-slate-300" />
                      <span>Settings & Storage</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* MOBILE TOGGLE */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((previous) => !previous)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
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

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm md:hidden">
          {/* Mobile Search */}
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search documents..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-xs outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              />
            </div>

            <select
              value={searchScope}
              onChange={handleSearchScopeChange}
              aria-label="Search scope"
              className="mt-2 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
            >
              <option value="ALL">All Documents</option>
              <option value="OWNED">My Documents</option>
              <option value="SHARED">Shared Documents</option>
            </select>
          </div>

          {/* User */}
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
                setIsNotificationsOpen(true);
              }}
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

            <button
              type="button"
              onClick={handleProfile}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <User className="h-4 w-4 text-slate-500" />
              <span>Your Profile</span>
            </button>

            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400"
            >
              <Settings className="h-4 w-4 text-slate-300" />
              <span>Settings & Storage</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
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
