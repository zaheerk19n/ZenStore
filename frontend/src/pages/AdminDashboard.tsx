import { useEffect, useState } from "react";
import { ArrowLeft, HardDrive, Users, Database, Shield, Server, AlertTriangle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fetchAdminStorageStats, type AdminStorageStats } from "../services/userService";
import { useAppDispatch } from "../redux/hooks";
import { showToast } from "../redux/features/toast/toastSlice";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStorageStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminStorageStats();
      setStats(data);
    } catch (err: any) {
      dispatch(
        showToast({
          type: "error",
          message: err?.response?.data?.message || "Failed to load admin storage stats.",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
              title="Back to Profile"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Admin Platform Storage & Quotas
                </h1>
                <span className="inline-flex items-center gap-1 rounded-md bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-800">
                  <Shield className="h-3 w-3" /> Admin Only
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Monitor global 25 GB Cloudinary free pool, user quotas, and registration limits.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadStats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>

        {/* METRICS CARDS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Platform Used Storage */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Storage Used
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                <HardDrive className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-extrabold text-slate-900">
                {stats ? formatBytes(stats.totalUsedBytes) : "..."}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Out of 25.0 GB Cloudinary Capacity ({stats ? stats.platformUsagePercentage.toFixed(1) : "0"}%)
              </p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-teal-600 transition-all duration-500"
                style={{ width: `${stats?.platformUsagePercentage || 0}%` }}
              />
            </div>
          </div>

          {/* Free Storage Pool */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Free Pool Available
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Database className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-extrabold text-emerald-600">
                {stats ? formatBytes(stats.freeAvailableBytes) : "..."}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Available for user uploads across platform
              </p>
            </div>
          </div>

          {/* Registered Users */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Registered Users
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-extrabold text-slate-900">
                {stats ? `${stats.totalRegisteredUsers} / ${stats.maxUsersCap}` : "..."}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Maximum platform user cap (25 max)
              </p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-blue-600 transition-all duration-500"
                style={{
                  width: `${((stats?.totalRegisteredUsers || 0) / (stats?.maxUsersCap || 25)) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Free User Slots */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Available Sign-up Slots
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <Server className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-extrabold text-purple-600">
                {stats ? `${stats.freeUserSlots} Slots` : "..."}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Reclaimed automatically upon account deletion
              </p>
            </div>
          </div>
        </div>

        {/* USER STORAGE BREAKDOWN TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              User Quota Breakdown (1 GB Allocation per User)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Per-user storage consumption tracked against 1,024 MB capacity limit.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Files Count</th>
                  <th className="px-6 py-3.5">Space Used</th>
                  <th className="px-6 py-3.5">1 GB Quota Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats?.users.map((u) => {
                  const isHigh = u.usagePercentage >= 80;
                  const isMedium = u.usagePercentage >= 50 && u.usagePercentage < 80;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <div>
                          <p className="font-semibold text-slate-800">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${
                            u.role === "ADMIN"
                              ? "bg-purple-50 text-purple-700 border border-purple-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {u.fileCount} files
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {formatBytes(u.usedBytes)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-48">
                          <div className="flex justify-between text-xs font-medium text-slate-600">
                            <span>{u.usagePercentage.toFixed(1)}%</span>
                            <span>1 GB Max</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isHigh
                                  ? "bg-rose-500"
                                  : isMedium
                                  ? "bg-amber-500"
                                  : "bg-teal-600"
                              }`}
                              style={{ width: `${Math.max(u.usagePercentage, 2)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {(!stats || stats.users.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                      No user accounts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* INFO CALLOUT */}
        <div className="flex gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-900">
          <AlertTriangle className="h-5 w-5 shrink-0 text-teal-700" />
          <div className="space-y-1">
            <p className="font-bold">Cloudinary Free Tier Policy Active</p>
            <p className="text-teal-800">
              Each registered user is assigned a strict 1 GB storage quota. When a user deletes their account, all their Cloudinary assets are removed and their 1 GB quota is reclaimed back into the free available storage pool.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
