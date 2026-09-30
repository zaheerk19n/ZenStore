import { Trash2, Construction, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TrashPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-50 px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-100">
          <Trash2 className="h-10 w-10 text-red-600" />
        </div>

        <div className="mb-3 flex items-center gap-2">
          <Construction className="h-5 w-5 text-teal-600" />
          <span className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            Under Development
          </span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Trash is coming soon
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          We’re currently developing the Trash feature. Soon, you’ll be able
          to view, restore, and permanently delete your deleted documents
          from here.
        </p>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back to Home
        </button>
      </div>
    </div>
  );
}