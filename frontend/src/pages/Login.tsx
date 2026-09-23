import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Share2,
  Cloud,
  ArrowRight,
  Check,
  X,
  FileText,
  Server,
  Zap,
  Folder,
  ChevronRight,
  Info,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { login, register } from "../redux/features/auth/authSlice";
import {
  selectAuthError,
  selectAuthLoading,
  selectIsAuthenticated,
} from "../redux/features/auth/authSelectors";

type AuthMode = "login" | "register";
type ToastType = "success" | "error" | "info";

type ToastMessage = {
  msg: string;
  type: ToastType;
};

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Redux Auth State
  const isLoading = useAppSelector(selectAuthLoading);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authError = useAppSelector(selectAuthError);

  // Auth mode toggle
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  // Form Fields - Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Form Fields - Register
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Active feature tab on desktop visual panel
  const [activeFeature, setActiveFeature] = useState(0);

  // Helper for password strength calculation
  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass)
      return {
        score: 0,
        label: "None",
        color: "bg-slate-200",
        text: "text-slate-400",
      };
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 1:
        return {
          score: 25,
          label: "Weak",
          color: "bg-rose-500",
          text: "text-rose-600",
        };
      case 2:
        return {
          score: 50,
          label: "Fair",
          color: "bg-amber-500",
          text: "text-amber-600",
        };
      case 3:
        return {
          score: 75,
          label: "Good",
          color: "bg-teal-500",
          text: "text-teal-600",
        };
      case 4:
        return {
          score: 100,
          label: "Strong",
          color: "bg-emerald-600",
          text: "text-emerald-600",
        };
      default:
        return {
          score: 10,
          label: "Too short",
          color: "bg-rose-400",
          text: "text-rose-500",
        };
    }
  };

  const passwordStrength = calculatePasswordStrength(regPassword);

  const showToast = (msg: string, type: ToastType = "success") => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Redirect on successful authentication
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Display Redux global auth errors if triggered
  useEffect(() => {
    if (authError) {
      showToast(authError, "error");
    }
  }, [authError]);

  const fillDemoCredentials = () => {
    if (authMode === "login") {
      setLoginEmail("alex.workspace@zenstore.io");
      setLoginPassword("ZenStore2026!");
      showToast("Demo credentials populated for Login", "info");
    } else {
      setRegName("Alex Vance");
      setRegEmail("alex.vance@zenstore.io");
      setRegPassword("ZenPass#2026");
      setRegConfirmPassword("ZenPass#2026");
      setAgreeTerms(true);
      showToast("Demo registration details filled", "info");
    }
  };

  // Redux Login dispatch
  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      showToast("Please enter both email and password.", "error");
      return;
    }

    try {
      await dispatch(
        login({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      ).unwrap();

      showToast("Successfully authenticated with Spring Boot!", "success");
      navigate("/", { replace: true });
    } catch (error) {
      const message =
        typeof error === "string" ? error : "Invalid email or password.";
      showToast(message, "error");
    }
  };

  // Redux Register dispatch
  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      showToast("Please fill in all required fields.", "error");
      return;
    }
    if (regPassword.length < 8) {
      showToast("Password must be at least 8 characters long.", "error");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }
    if (!agreeTerms) {
      showToast("Please accept the Terms of Service.", "error");
      return;
    }

    try {
      await dispatch(
        register({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      ).unwrap();

      showToast(
        "Account created! Auto-logging you into Zen Store...",
        "success",
      );
      navigate("/", { replace: true });
    } catch (error) {
      const message =
        typeof error === "string" ? error : "Unable to create your account.";
      showToast(message, "error");
    }
  };

  // Feature Showcase Data
  const featureList = [
    {
      id: "cloudinary",
      title: "Authenticated Cloud Storage",
      icon: Cloud,
      badge: "Security First",
      description:
        'Files stored via Cloudinary with "authenticated" access type. Access is granted through short-lived signed URLs generated only after Spring Boot verifies authorization.',
      bullet1: "Direct signed URL generation on backend",
      bullet2: "No public URL leaks bypass DB security checks",
    },
    {
      id: "ai-fastapi",
      title: "FastAPI Microservice Engine",
      icon: Sparkles,
      badge: "Automated AI",
      description:
        "Asynchronous document parsing using PyMuPDF and python-docx. Instant zero-shot classification and automatic keyword extraction.",
      bullet1: "Non-blocking async task processing with webhooks",
      bullet2: "Auto-tags Invoices, Resumes, Legal & Reports",
    },
    {
      id: "permissions",
      title: "Granular Access Control",
      icon: Share2,
      badge: "Database Verified",
      description:
        "Fine-grained file & folder permission matrix allowing explicit Viewer or Editor roles per user, strictly validated on every Spring Boot endpoint.",
      bullet1: "Strict permission check middleware layer",
      bullet2: "Shared-with-me collaborative workspaces",
    },
  ];

  useEffect(() => {
    // Inject Cormorant Garamond & Inter fonts dynamically
    const linkFont = document.createElement("link");
    linkFont.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@300;400;500;600;700&display=swap";
    linkFont.rel = "stylesheet";
    document.head.appendChild(linkFont);
    return () => {
      if (document.head.contains(linkFont)) {
        document.head.removeChild(linkFont);
      }
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] font-['Inter',sans-serif] flex flex-col justify-between selection:bg-[#008080]/15 selection:text-[#008080] antialiased">
      {/* Dynamic Style injection for Cormorant Garamond font */}
      <style>{`
        .font-serif-zen {
          font-family: 'Cormorant Garamond', Georgia, serif;
        }
      `}</style>

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 animate-bounce transition-all duration-300">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toastMessage.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : toastMessage.type === "info"
                  ? "bg-cyan-50 border-cyan-200 text-cyan-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            {toastMessage.type === "error" ? (
              <X className="w-5 h-5 text-rose-600" />
            ) : toastMessage.type === "info" ? (
              <Info className="w-5 h-5 text-cyan-600" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
            <span>{toastMessage.msg}</span>
          </div>
        </div>
      )}

      {/* Header bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 p-1 rounded-xl bg-[#f9fdfd] flex items-center justify-center text-white shadow-md shadow-[#008080]/20 overflow-hidden">
            <img
              src="zenstore-logo-removebg-preview.png"
              alt="Zen Store Logo"
            />
          </div>
          <div>
            <span className="font-serif-zen text-2xl font-bold tracking-tight text-[#0F172A]">
              Zen Store
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-[#008080]/10 text-[#008080] font-semibold tracking-wide uppercase">
              Cloud Workspace
            </span>
          </div>
        </div>

        {/* Header Action / Demo Trigger */}
        <button
          onClick={fillDemoCredentials}
          type="button"
          className="text-xs font-medium px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shadow-sm flex items-center gap-2"
        >
          <Zap className="w-3.5 h-3.5 text-[#008080]" />
          <span>Quick Fill Demo Data</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-center">
        {isAuthenticated ? (
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-8 text-center animate-fade-in">
            <div className="w-16 h-16 bg-[#008080]/10 rounded-full flex items-center justify-center mx-auto mb-5 text-[#008080]">
              <ShieldCheck className="w-10 h-10" />
            </div>

            <h2 className="font-serif-zen text-3xl font-bold text-[#0F172A] mb-2">
              Welcome to Zen Store Workspace
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
              Spring Security JWT session successfully initialized. Your private
              documents, Cloudinary assets, and AI categorizations are synced.
            </p>

            {/* Interactive Workspace Shortcuts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-left">
              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#008080]/40 transition-colors cursor-pointer group">
                <div className="flex items-center justify-between mb-2">
                  <Folder className="w-5 h-5 text-[#008080]" />
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  My Documents
                </div>
                <div className="text-[11px] text-slate-500">
                  14 Files • 4 Folders
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#008080]/40 transition-colors cursor-pointer group">
                <div className="flex items-center justify-between mb-2">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  AI Tagged Category
                </div>
                <div className="text-[11px] text-slate-500">
                  FastAPI Extraction
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#008080]/40 transition-colors cursor-pointer group">
                <div className="flex items-center justify-between mb-2">
                  <Share2 className="w-5 h-5 text-[#008080]" />
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  Shared With Me
                </div>
                <div className="text-[11px] text-slate-500">
                  3 Granular Shares
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#008080] hover:bg-[#006666] text-white font-medium text-sm transition-colors"
            >
              Go to Workspace Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Form Panel */}
            <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-[#E2E8F0] p-6 sm:p-8">
                {/* Form Header */}
                <div className="mb-6">
                  <span className="text-xs font-semibold tracking-wider text-[#008080] uppercase">
                    Zen Store Security
                  </span>
                  <h1 className="font-serif-zen text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1 mb-2">
                    {authMode === "login" ? "Welcome Back" : "Create Account"}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {authMode === "login"
                      ? "Access your encrypted files, documents, and AI keywords."
                      : "Join Zen Store to organize and auto-categorize your docs."}
                  </p>
                </div>

                {/* Tab Switcher */}
                <div className="grid grid-cols-2 p-1 bg-[#F1F5F9] rounded-xl mb-6 text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className={`py-2 rounded-lg transition-all duration-200 ${
                      authMode === "login"
                        ? "bg-white text-[#008080] shadow-sm font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("register")}
                    className={`py-2 rounded-lg transition-all duration-200 ${
                      authMode === "register"
                        ? "bg-white text-[#008080] shadow-sm font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Register
                  </button>
                </div>

                {/* LOGIN FORM */}
                {authMode === "login" && (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    {/* Email input */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Work / Personal Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          disabled={isLoading}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080] transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {/* Password input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-slate-700">
                          Password
                        </label>
                        <a
                          href="#forgot"
                          onClick={(e) => {
                            e.preventDefault();
                            showToast(
                              "Password reset endpoint is not connected yet.",
                              "info",
                            );
                          }}
                          className="text-xs font-medium text-[#008080] hover:underline"
                        >
                          Forgot Password?
                        </a>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showLoginPassword ? "text" : "password"}
                          required
                          value={loginPassword}
                          disabled={isLoading}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080] transition-all disabled:opacity-60"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowLoginPassword(!showLoginPassword)
                          }
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Remember me option */}
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 text-[#008080] focus:ring-[#008080] border-slate-300 rounded cursor-pointer accent-[#008080]"
                      />
                      <label
                        htmlFor="remember-me"
                        className="ml-2 block text-xs text-slate-600 cursor-pointer select-none"
                      >
                        Remember this session (JWT Refresh Token)
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full mt-2 py-3 px-4 rounded-xl bg-[#008080] hover:bg-[#006666] text-white font-medium text-sm transition-all duration-200 shadow-md shadow-[#008080]/20 flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Verifying with Spring Security...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In with JWT</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* REGISTER FORM */}
                {authMode === "register" && (
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={regName}
                          disabled={isLoading}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="e.g. Alex Vance"
                          className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080] transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {/* Work Email */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          disabled={isLoading}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="alex@zenstore.io"
                          className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080] transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {/* Create Password */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showRegPassword ? "text" : "password"}
                          required
                          value={regPassword}
                          disabled={isLoading}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          className="w-full pl-10 pr-10 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080] transition-all disabled:opacity-60"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showRegPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Password Strength Indicator */}
                      {regPassword && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-slate-500">Strength:</span>
                            <span
                              className={`font-semibold ${passwordStrength.text}`}
                            >
                              {passwordStrength.label}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                              style={{ width: `${passwordStrength.score}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type="password"
                          required
                          value={regConfirmPassword}
                          disabled={isLoading}
                          onChange={(e) =>
                            setRegConfirmPassword(e.target.value)
                          }
                          placeholder="Repeat password"
                          className={`w-full pl-10 pr-10 py-2 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
                            regConfirmPassword &&
                            regConfirmPassword !== regPassword
                              ? "border-rose-300 focus:ring-rose-200 focus:border-rose-500"
                              : "border-[#E2E8F0] focus:ring-[#008080]/30 focus:border-[#008080]"
                          }`}
                        />
                        {regConfirmPassword && (
                          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
                            {regConfirmPassword === regPassword ? (
                              <Check className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <X className="w-4 h-4 text-rose-500" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Terms & Conditions */}
                    <div className="flex items-start pt-1">
                      <input
                        id="terms"
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 text-[#008080] focus:ring-[#008080] border-slate-300 rounded cursor-pointer accent-[#008080]"
                      />
                      <label
                        htmlFor="terms"
                        className="ml-2 block text-xs text-slate-600 leading-normal"
                      >
                        I agree to Zen Store's{" "}
                        <a
                          href="#terms"
                          onClick={(e) => e.preventDefault()}
                          className="text-[#008080] hover:underline"
                        >
                          Terms of Service
                        </a>{" "}
                        and{" "}
                        <a
                          href="#privacy"
                          onClick={(e) => e.preventDefault()}
                          className="text-[#008080] hover:underline"
                        >
                          Privacy Policy
                        </a>
                        .
                      </label>
                    </div>

                    {/* Submit Registration */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#008080] hover:bg-[#006666] text-white font-medium text-sm transition-all duration-200 shadow-md shadow-[#008080]/20 flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <span>Create Zen Store Account</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* Divider */}
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E2E8F0]" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400 font-medium">
                      Or continue with
                    </span>
                  </div>
                </div>

                {/* Social Logins */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      showToast("Google Auth is not connected yet.", "info")
                    }
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12s.7 2.3 1.9 4.7l3.7-2.9z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
                      />
                    </svg>
                    Google
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      showToast("GitHub Auth is not connected yet.", "info")
                    }
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <svg
                      className="w-4 h-4 fill-current text-[#0F172A]"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                    GitHub
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Platform Visual & Core Feature Highlights */}
            <div className="hidden lg:block lg:col-span-6 xl:col-span-7 pl-4">
              <div className="bg-[#008080] rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-2xl shadow-[#008080]/30">
                {/* Background decorative elements */}
                <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-teal-100 mb-6">
                    <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                    <span>Zen Store Architecture Highlights</span>
                  </div>

                  {/* Headline */}
                  <h2 className="font-serif-zen text-3xl sm:text-4xl font-bold leading-tight mb-4">
                    Your personal knowledge repository.
                  </h2>
                  <p className="text-teal-100/80 text-sm leading-relaxed mb-8 max-w-lg">
                    Fostering clarity, organization, and a calm, efficient
                    digital workspace powered by modern Cloudinary storage and
                    Python FastAPI intelligence.
                  </p>

                  {/* Interactive Feature Tabs */}
                  <div className="space-y-3 mb-8">
                    {featureList.map((item, idx) => {
                      const IconComponent = item.icon;
                      const isActive = activeFeature === idx;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveFeature(idx)}
                          className={`p-4 rounded-2xl transition-all cursor-pointer border ${
                            isActive
                              ? "bg-white/15 backdrop-blur-md border-white/30 shadow-lg"
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`p-2.5 rounded-xl ${
                                isActive
                                  ? "bg-white text-[#008080]"
                                  : "bg-white/10 text-white"
                              }`}
                            >
                              <IconComponent className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-white">
                                  {item.title}
                                </h3>
                                <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded bg-white/10 text-teal-200 border border-white/10">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-xs text-teal-100/70 mt-1 line-clamp-2">
                                {item.description}
                              </p>

                              {isActive && (
                                <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-1 gap-1.5 animate-fade-in">
                                  <div className="flex items-center gap-2 text-xs text-teal-100">
                                    <Check className="w-3.5 h-3.5 text-teal-300" />
                                    <span>{item.bullet1}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-teal-100">
                                    <Check className="w-3.5 h-3.5 text-teal-300" />
                                    <span>{item.bullet2}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tech Stack Pills Footer */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-teal-100/70">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 text-teal-300" />
                      <span>Spring Boot 3 + FastAPI</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-teal-300" />
                      <span>BCrypt & JWT Auth</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-teal-300" />
                      <span>PyMuPDF Engine</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-[#E2E8F0] mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          © {new Date().getFullYear()} Zen Store Inc. All rights reserved.
          Version 1.0
        </div>
        <div className="flex items-center gap-6">
          <a
            href="#privacy"
            onClick={(e) => e.preventDefault()}
            className="hover:text-slate-900 transition-colors"
          >
            Privacy Policy
          </a>
          <a
            href="#terms"
            onClick={(e) => e.preventDefault()}
            className="hover:text-slate-900 transition-colors"
          >
            Terms of Service
          </a>
          <a
            href="#security"
            onClick={(e) => e.preventDefault()}
            className="hover:text-slate-900 transition-colors"
          >
            Security Overview
          </a>
        </div>
      </footer>
    </div>
  );
}
