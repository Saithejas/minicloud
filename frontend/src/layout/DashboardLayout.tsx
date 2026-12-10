
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-900">

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="ml-64 min-h-screen">

        {/* Header */}
        <Header />

        {/* Page content */}
        <main className="p-8 text-white">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
