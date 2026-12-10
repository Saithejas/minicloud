
import { Bell, Search, UserCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950 px-8 text-white">

      {/* Page title */}
      <div>
        <h2 className="text-lg font-semibold">
          Cloud Dashboard
        </h2>
        <p className="text-xs text-slate-400">
          Manage your compute infrastructure
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-5">

        <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 md:flex">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search resources..."
            className="w-44 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-blue-500" />
        </button>

        <div className="flex items-center gap-2 border-l border-slate-800 pl-5">
          <UserCircle size={30} className="text-slate-400" />
          <div className="hidden sm:block">
            <p className="text-sm font-medium">Cloud Developer</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
        </div>

      </div>
    </header>
  );
}
