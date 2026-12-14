
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Square,
  RotateCcw,
  Trash2,
  Server,
  Cpu,
  MemoryStick,
  Calendar,
  Copy,
} from "lucide-react";
import { instanceApi } from "../services/api";
import type { Instance } from "../services/api";

interface Metrics {
  status: string;
  cpu_percent: number;
  memory_usage_mb: number;
  memory_limit_mb: number;
  memory_percent: number;
}

export default function InstanceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [instance, setInstance] = useState<Instance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [metricsError, setMetricsError] = useState("");

  // Fetch instance details
  const fetchInstance = useCallback(async () => {
    if (!id) {
      setError("Invalid instance ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await instanceApi.getById(Number(id));
      setInstance(response.data);
      setError("");
    } catch {
      setError("Unable to load instance details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch live Docker metrics
  const fetchMetrics = useCallback(async () => {
    if (!id) return;

    try {
      const response = await instanceApi.getMetrics(Number(id));

      setMetrics(response.data);
      setMetricsError("");
    } catch {
      setMetrics(null);
      setMetricsError("Unable to fetch live metrics.");
    }
  }, [id]);

  // Initial fetch and automatic refresh every 5 seconds
  useEffect(() => {
    void fetchInstance();
    void fetchMetrics();

    const intervalId = window.setInterval(() => {
      void fetchInstance();
      void fetchMetrics();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [fetchInstance, fetchMetrics]);

  // Start, stop and restart actions
  const handleAction = async (
    action: "start" | "stop" | "restart"
  ) => {
    if (!instance) return;

    try {
      if (action === "start") {
        await instanceApi.start(instance.id);
      }

      if (action === "stop") {
        await instanceApi.stop(instance.id);
      }

      if (action === "restart") {
        await instanceApi.restart(instance.id);
      }

      await fetchInstance();
      await fetchMetrics();
    } catch {
      setError(`Failed to ${action} instance.`);
    }
  };

  // Delete instance
  const handleDelete = async () => {
    if (!instance) return;

    if (!window.confirm(`Delete instance "${instance.name}"?`)) {
      return;
    }

    try {
      await instanceApi.delete(instance.id);
      navigate("/instances");
    } catch {
      setError("Failed to delete instance.");
    }
  };

  // Loading state
  if (loading) {
    return (
      <p className="text-slate-400">
        Loading instance details...
      </p>
    );
  }

  // Not found state
  if (!instance) {
    return (
      <div>
        <p className="text-red-400">
          {error || "Instance not found."}
        </p>

        <button
          onClick={() => navigate("/instances")}
          className="mt-4 text-blue-400"
        >
          Back to instances
        </button>
      </div>
    );
  }

  // Prefer Docker's live status when metrics are available
  const currentStatus = metrics?.status ?? instance.status;
  const isRunning = currentStatus === "running";

  // Keep progress bar widths within 0–100%
  const cpuWidth = Math.min(
    100,
    Math.max(0, metrics?.cpu_percent ?? 0)
  );

  const memoryWidth = Math.min(
    100,
    Math.max(0, metrics?.memory_percent ?? 0)
  );

  return (
    <div className="space-y-8">

      {/* Back button */}
      <button
        onClick={() => navigate("/instances")}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to instances
      </button>

      {/* Instance header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Server size={28} className="text-blue-400" />

            <h1 className="text-3xl font-bold">
              {instance.name}
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Instance ID: #{instance.id}
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm ${isRunning
            ? "bg-emerald-500/10 text-emerald-400"
            : "bg-slate-700 text-slate-300"
            }`}
        >
          ● {currentStatus}
        </span>
      </div>

      {/* Error message */}
      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Instance actions */}
      <div className="flex flex-wrap gap-3">
        {isRunning ? (
          <button
            onClick={() => handleAction("stop")}
            className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 hover:bg-amber-500"
          >
            <Square size={16} />
            Stop
          </button>
        ) : (
          <button
            onClick={() => handleAction("start")}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 hover:bg-emerald-500"
          >
            <Play size={16} />
            Start
          </button>
        )}

        <button
          onClick={() => handleAction("restart")}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500"
        >
          <RotateCcw size={16} />
          Restart
        </button>

        <button
          onClick={handleDelete}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 hover:bg-red-500"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>

      {/* Live resource metrics */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            Live Resource Usage
          </h2>

          <span className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Refreshes every 5 seconds
          </span>
        </div>

        {metricsError && (
          <p className="mb-4 text-sm text-amber-400">
            {metricsError}
          </p>
        )}

        {metrics ? (
          <div className="grid gap-8 md:grid-cols-2">

            {/* CPU metrics */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Cpu size={20} className="text-purple-400" />
                  CPU Usage
                </div>

                <span className="text-xl font-semibold">
                  {metrics.cpu_percent.toFixed(2)}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-purple-500 transition-all duration-500"
                  style={{ width: `${cpuWidth}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Allocated CPU: {instance.cpu_limit} vCPU
              </p>
            </div>

            {/* Memory metrics */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <MemoryStick size={20} className="text-emerald-400" />
                  Memory Usage
                </div>

                <span className="text-xl font-semibold">
                  {metrics.memory_percent.toFixed(2)}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${memoryWidth}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                {metrics.memory_usage_mb.toFixed(2)} MB used /
                {" "}
                {metrics.memory_limit_mb.toFixed(2)} MB available
              </p>
            </div>
          </div>
        ) : (
          !metricsError && (
            <p className="text-sm text-slate-400">
              Loading live metrics...
            </p>
          )
        )}
      </div>

      {/* Configuration and instance information */}
      <div className="grid gap-5 md:grid-cols-2">

        {/* Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Configuration
          </h2>

          <div className="space-y-5">

            <div className="flex items-center gap-3">
              <Server className="text-blue-400" />

              <div>
                <p className="text-sm text-slate-400">
                  Docker Image
                </p>
                <p>{instance.image}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Cpu className="text-purple-400" />

              <div>
                <p className="text-sm text-slate-400">
                  CPU Limit
                </p>
                <p>{instance.cpu_limit} vCPU</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MemoryStick className="text-emerald-400" />

              <div>
                <p className="text-sm text-slate-400">
                  Memory Limit
                </p>
                <p>{instance.memory_limit} MB</p>
              </div>
            </div>
          </div>
        </div>

        {/* Instance information */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Instance Information
          </h2>

          <div className="space-y-5">

            <div>
              <p className="text-sm text-slate-400">
                Instance ID
              </p>
              <p>#{instance.id}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Owner ID
              </p>
              <p>{instance.owner_id}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Container ID
              </p>

              <div className="flex items-center gap-2">
                <p className="break-all text-sm">
                  {instance.container_id || "Not available"}
                </p>

                {instance.container_id && (
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(
                        instance.container_id!
                      )
                    }
                    title="Copy container ID"
                    className="text-slate-400 hover:text-white"
                  >
                    <Copy size={15} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-2 text-sm text-slate-400">
                <Calendar size={15} />
                Created At
              </p>

              <p>
                {new Date(instance.created_at).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
