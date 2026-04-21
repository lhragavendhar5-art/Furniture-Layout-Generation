import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || "/home";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate(from, { replace: true });
    }
  }, [user, loading, navigate, from]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        err.message ||
        "Invalid email or password.";
      setError(typeof msg === "string" ? msg : "Login failed.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-200 via-slate-100 to-blue-50/80 px-3 py-10 sm:px-6">
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200/80">
        <div className="grid md:grid-cols-5">
          <div className="hidden bg-gradient-to-b from-blue-950 to-blue-900 md:col-span-2 md:block" />
          <div className="p-8 md:col-span-3">
            <h1 className="text-2xl font-bold text-blue-950">Login</h1>
            <p className="mt-1 text-sm text-slate-600">
              Sign in to access your layout dashboard.
            </p>
            <form onSubmit={submit} className="mt-8 space-y-5">
              {error ? (
                <div
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
                  role="alert"
                >
                  {error}
                </div>
              ) : null}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none ring-blue-900/0 transition focus:border-blue-800 focus:ring-2 focus:ring-blue-900/20"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-900/20"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 py-3 text-sm font-semibold text-white shadow-md transition hover:from-blue-950 hover:to-blue-900"
              >
                Login
              </button>
            </form>
            <div className="mt-4 flex flex-col gap-2 text-center text-sm">
              <a href="#" className="text-blue-800 hover:underline">
                Forgot password?
              </a>
              <p className="text-slate-600">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="font-medium text-blue-900 hover:underline">
                  Register →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
