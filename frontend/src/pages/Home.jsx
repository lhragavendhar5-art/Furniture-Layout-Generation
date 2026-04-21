import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell.jsx";
import { HeroIllustration } from "../components/HeroIllustration.jsx";

export function Home() {
  return (
    <AppShell
      footer={
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/history"
            className="rounded-xl bg-blue-800/90 px-6 py-2.5 text-sm font-medium text-white shadow transition hover:bg-blue-700"
          >
            History
          </Link>
          <Link
            to="/room"
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow transition hover:bg-blue-500"
          >
            Get Started
          </Link>
        </div>
      }
    >
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold leading-tight text-blue-950 sm:text-4xl">
            Furniture Layout Recommendation System
          </h1>
          <p className="mt-4 text-lg text-blue-900/80">
            Welcome! Let&apos;s design your room layout. Click &quot;Get Started&quot; to
            begin.
          </p>
          <Link
            to="/room"
            className="mt-8 inline-flex rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 px-8 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-blue-950 hover:to-blue-900"
          >
            Get Started
          </Link>
        </div>
        <div className="flex flex-1 justify-center lg:justify-end">
          <HeroIllustration />
        </div>
      </div>
    </AppShell>
  );
}
