import { useEffect, useState } from "react";
import { ArrowLeft, Mail, Shield, User, HardDrive, Trash2, AlertTriangle, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { selectUser } from "../redux/features/auth/authSelectors";
import { clearAuth } from "../redux/features/auth/authSlice";
import { showToast } from "../redux/features/toast/toastSlice";
import { fetchUserStorageStats, deleteUserAccount, type UserStorageStats } from "../services/userService";

function formatMB(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export default function Profile() {
  const user = useAppSelector(selectUser);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [storageStats, setStorageStats] = useState<UserStorageStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      fetchUserStorageStats()
        .then((data) => setStorageStats(data))
        .catch(() => {})
        .finally(() => setStatsLoading(false));
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteUserAccount();
      dispatch(clearAuth());
      dispatch(
        showToast({
          type: "success",
          message: "Your account and all stored files have been removed from Cloudinary.",
        })
      );
      navigate("/login");
    } catch (err: any) {
      dispatch(
        showToast({
          type: "error",
          message: err?.response?.data?.message || "Could not delete account. Please try again.",
        })
      );
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
              aria-label="Back to dashboard"
              title="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Your Profile
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage your account information and storage allocation.
              </p>
            </div>
          </div>

          {user.role === "ADMIN" && (
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 shadow-sm transition-colors hover:bg-teal-100"
            >
              <Shield className="h-4 w-4 text-teal-700" />
              Admin Capacity Dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* PROFILE CARD */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-teal-700 to-teal-500" />

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-teal-800 text-2xl font-bold text-white shadow-md">
                  {initials}
                </div>

                <div className="pb-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    {user.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                </div>
              </div>

              {/* ROLE */}
              <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2">
                <Shield className="h-4 w-4 text-teal-700" />
                <span className="text-xs font-bold text-teal-800">
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ACCOUNT INFORMATION */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
            <h2 className="text-base font-semibold text-slate-900">
              Account Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your ZenStore account details.
            </p>
          </div>

          <div className="grid gap-px bg-slate-100 sm:grid-cols-2">
            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <User className="h-4 w-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">Full Name</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-800">{user.name}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">Email Address</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{user.email}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <Shield className="h-4 w-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">Account Role</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-800">{user.role}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <HardDrive className="h-4 w-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">Personal Storage Quota</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-800">1.0 GB Allocation</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STORAGE OVERVIEW (1 GB PER USER) */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
            <h2 className="text-base font-semibold text-slate-900">
              Storage Overview (1 GB Quota)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your document storage usage tracked against your 1,024 MB allocation.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Cloudinary Storage Consumption
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {statsLoading
                    ? "Calculating storage usage..."
                    : storageStats
                    ? `${formatMB(storageStats.usedBytes)} / 1,024.0 MB used (${storageStats.usagePercentage.toFixed(1)}%) across ${storageStats.fileCount} file(s)`
                    : "Usage statistics unavailable"}
                </p>
              </div>

              <HardDrive className="h-5 w-5 text-teal-600" />
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.max(storageStats?.usagePercentage || 0, 1))}%`,
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>
                {storageStats ? `${formatMB(storageStats.usedBytes)} used` : "0 MB"}
              </span>
              <span>1,024 MB (1 GB)</span>
            </div>
          </div>
        </section>

        {/* DANGER ZONE / ACCOUNT DELETION */}
        <section className="rounded-2xl border border-rose-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-rose-100 bg-rose-50/50 px-5 py-4 sm:px-7">
            <h2 className="text-base font-semibold text-rose-900">
              Danger Zone
            </h2>
            <p className="mt-1 text-xs text-rose-700">
              Account removal and Cloudinary storage reclamation.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            {user.role === "ADMIN" ? (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <Shield className="h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">Admin Account Protection Active</p>
                  <p className="mt-0.5 text-amber-800">
                    Admin accounts cannot be deleted to preserve system administration and platform management integrity.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Delete Your Account
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Permanently delete your account and all stored documents from Cloudinary. Reclaims your 1 GB space and frees a platform slot.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Delete Account & Reclaim Storage?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              This action <span className="font-bold text-rose-600">cannot be undone</span>. All your uploaded documents, version history, and Cloudinary assets will be permanently destroyed. Your 1 GB quota will be returned to the free pool.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isDeleting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete My Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
