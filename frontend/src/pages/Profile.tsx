import { ArrowLeft, Mail, Shield, User, HardDrive } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAppSelector } from "../redux/hooks";
import { selectUser } from "../redux/features/auth/authSelectors";

export default function Profile() {
  const user = useAppSelector(selectUser);

  const navigate = useNavigate();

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

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* HEADER */}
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
              Manage your account information and storage.
            </p>
          </div>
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
                  <p className="text-xs font-medium text-slate-400">
                    Full Name
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-slate-800">
                    {user.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">
                    Email Address
                  </p>

                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <Shield className="h-4 w-4 text-slate-500" />
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Account Role
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-slate-800">
                    {user.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                  <HardDrive className="h-4 w-4 text-slate-500" />
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Storage</p>

                  <p className="mt-0.5 text-sm font-semibold text-slate-800">
                    Cloudinary
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STORAGE OVERVIEW */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
            <h2 className="text-base font-semibold text-slate-900">
              Storage Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Your document storage usage.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Cloudinary Storage
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Storage statistics will appear here when available.
                </p>
              </div>

              <HardDrive className="h-5 w-5 text-teal-600" />
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-0 rounded-full bg-teal-600" />
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Usage unavailable</span>
              <span>Cloudinary</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
