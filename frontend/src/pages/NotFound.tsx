import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion, Home } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 antialiased">
      <div className="w-full max-w-xl text-center">

        {/* Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-50 border border-teal-100">
          <FileQuestion className="h-10 w-10 text-teal-600" />
        </div>

        {/* Error Code */}
        <p className="text-sm font-semibold tracking-widest text-teal-600 uppercase">
          Error 404
        </p>

        {/* Heading */}
        <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>

        {/* Description */}
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-500">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to your ZenStore workspace.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-teal-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>

        {/* Branding */}
        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <div className="h-1.5 w-1.5 rounded-full bg-teal-500" />
          <span>ZenStore</span>
        </div>
      </div>
    </div>
  );
};

export default NotFound;