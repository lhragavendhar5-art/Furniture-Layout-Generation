import { Header } from "./Header.jsx";

/** Wraps page content in a centered card with the shared header. */
export function AppShell({ children, footer }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-200 via-slate-100 to-blue-50/80 px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[1.75rem] bg-white shadow-card ring-1 ring-slate-200/80">
        <Header />
        <div className="bg-gradient-to-b from-blue-50/40 to-white px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
        {footer ? (
          <div className="border-t border-blue-900/10 bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 px-4 py-4 sm:px-8">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
