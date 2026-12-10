
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";

import Instances from "./pages/Instances";
import CreateInstance from "./pages/CreateInstance";
import Login from "./pages/Login";
import InstanceDetails from "./pages/InstanceDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/instances" element={<Instances />} />
          <Route path="/instances/create" element={<CreateInstance />} />
          <Route path="/instances/:id" element={<InstanceDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
