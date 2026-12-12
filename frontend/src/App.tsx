
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Instances from "./pages/Instances";
import CreateInstance from "./pages/CreateInstance";
import Login from "./pages/Login";
import InstanceDetails from "./pages/InstanceDetails";
import Monitoring from "./pages/Monitoring";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;
