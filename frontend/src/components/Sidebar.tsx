
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Server,
  PlusCircle,
  Activity,
  Settings,
  Cloud,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Instances",
    path: "/instances",
    icon: Server,
  },
  {
    name: "Create Instance",
    path: "/instances/create",
    icon: PlusCircle,
  },
  {
    name: "Monitoring",
    path: "/monitoring",
    icon: Activity,
  },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 text-white">

      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-blue-600 p-2">
          <Cloud size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">
            MiniCloud
          </h1>
          <p className="text-xs text-slate-400">
            Compute Platform
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="border-t border-slate-800 p-4">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <Settings size={19} />
          Settings
        </NavLink>

        <div className="mt-4 rounded-lg bg-slate-900 p-3">
          <p className="text-xs font-semibold text-white">
            MiniCloud Platform
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Manage your compute resources
          </p>
        </div>
      </div>
    </aside>
  );
}
