
import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import InstanceTable from "../components/InstanceTable";
import { instanceApi, type Instance } from "../services/api";

export default function Instances() {
  const [instances, setInstances] = useState<Instance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInstances = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await instanceApi.getAll();
      setInstances(response.data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to load instances."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstances();
  }, []);

  const handleStart = async (id: number) => {
    try {
      await instanceApi.start(id);
      await fetchInstances();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to start instance.");
    }
  };

  const handleStop = async (id: number) => {
    try {
      await instanceApi.stop(id);
      await fetchInstances();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to stop instance.");
    }
  };

  const handleRestart = async (id: number) => {
    try {
      await instanceApi.restart(id);
      await fetchInstances();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to restart instance.");
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this instance?"
    );

    if (!confirmed) return;

    try {
      await instanceApi.delete(id);
      await fetchInstances();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete instance.");
    }
  };

  return (
    <div className="space-y-8">

      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Compute Instances
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, monitor and manage your compute resources.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchInstances}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/instances/create"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            <Plus size={17} />
            Create Instance
          </Link>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Instance list */}
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-10 text-center text-slate-400">
          Loading instances...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Total Instances</p>
              <h2 className="mt-3 text-3xl font-bold text-white">
                {instances.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Running</p>
              <h2 className="mt-3 text-3xl font-bold text-emerald-400">
                {instances.filter(
                  (item) => item.status.toLowerCase() === "running"
                ).length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Stopped</p>
              <h2 className="mt-3 text-3xl font-bold text-orange-400">
                {instances.filter(
                  (item) => item.status.toLowerCase() === "exited" ||
                    item.status.toLowerCase() === "stopped"
                ).length}
              </h2>
            </div>
          </div>

          <InstanceTable
            instances={instances.map((item) => ({
              id: item.id,
              name: item.name,
              image: item.image,
              status: item.status,
              cpu: item.cpu_limit,
              memory: item.memory_limit,
            }))}
            onStart={handleStart}
            onStop={handleStop}
            onRestart={handleRestart}
            onDelete={handleDelete}
          />
        </>
      )}
    </div>
  );
}
