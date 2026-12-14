
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./layout/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Instances = lazy(() => import("./pages/Instances"));
const CreateInstance = lazy(() => import("./pages/CreateInstance"));
const Login = lazy(() => import("./pages/Login"));
const InstanceDetails = lazy(() => import("./pages/InstanceDetails"));
const Monitoring = lazy(() => import("./pages/Monitoring"));

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white">
            <div className="text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-blue-500" />
              <p className="text-sm text-gray-400">Loading MiniCloud...</p>
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/instances" element={<Instances />} />
              <Route path="/instances/create" element={<CreateInstance />} />
              <Route path="/instances/:id" element={<InstanceDetails />} />
              <Route path="/monitoring" element={<Monitoring />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
