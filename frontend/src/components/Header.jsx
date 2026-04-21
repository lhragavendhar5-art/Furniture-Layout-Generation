import { Home, LogOut, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Top bar: navy gradient, home icon, title, menu (decorative for demo).
 */
export function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="rounded-t-[1.25rem] bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 px-4 py-3.5 text-white shadow-md">
      <div className="flex items-center justify-between gap-3">
        <Link to="/home" className="flex items-center gap-2 transition hover:opacity-90">
          <Home className="h-5 w-5 shrink-0" aria-hidden />
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            Furniture Layout System
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={() => logout()}
              className="hidden items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium hover:bg-white/10 sm:inline-flex"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          ) : null}
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
