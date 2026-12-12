
import { useEffect, useState } from "react";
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

export default function InstanceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [instance, setInstance] = useState<Instance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInstance = async () => {
    try {
      const response = await instanceApi.getById(Number(id));
      setInstance(response.data);
      setError("");
    } catch {
      setError("Unable to load instance details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstance();
  }, [id]);

  const handleAction = async (
    action: "start" | "stop" | "restart"
  ) => {
    if (!instance) return;

    try {
      if (action === "start") await instanceApi.start(instance.id);
      if (action === "stop") await instanceApi.stop(instance.id);
      if (action === "restart") await instanceApi.restart(instance.id);

      await fetchInstance();
    } catch {
      setError(`Failed to ${action} instance.`);
    }
  };

  const handleDelete = async () => {
    if (!instance) return;

    if (!window.confirm(`Delete instance "${instance.name}"?`)) return;

    try {
      await instanceApi.delete(instance.id);
      navigate("/instances");
    } catch {
      setError("Failed to delete instance.");
    }
  };

  if (loading) {
    return <p className="text-slate-400">Loading instance details...</p>;
  }

  if (!instance) {
    return (
      <div>
        <p className="text-red-400">{error || "Instance not found."}</p>
        <button
          onClick={() => navigate("/instances")}
          className="mt-4 text-blue-400"
        >
          Back to instances
        </button>
      </div>
    );
  }

  const isRunning = instance.status === "running";

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate("/instances")}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to instances
      </button>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Server size={28} className="text-blue-400" />
            <h1 className="text-3xl font-bold">{instance.name}</h1>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Instance ID: #{instance.id}
          </p>
        </div>

        <span className={`rounded-full px-4 py-2 text-sm ${isRunning
            ? "bg-emerald-500/10 text-emerald-400"
            : "bg-slate-700 text-slate-300"
          }`}>
          ● {instance.status}
        </span>
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {isRunning ? (
          <button
            onClick={() => handleAction("stop")}
            className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 hover:bg-amber-500"
          >
            <Square size={16} /> Stop
          </button>
        ) : (
          <button
            onClick={() => handleAction("start")}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 hover:bg-emerald-500"
          >
            <Play size={16} /> Start
          </button>
        )}

        <button
          onClick={() => handleAction("restart")}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500"
        >
          <RotateCcw size={16} /> Restart
        </button>

        <button
          onClick={handleDelete}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 hover:bg-red-500"
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
          <h2 className="mb-5 text-lg font-semibold">Configuration</h2>

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Server className="text-blue-400" />
              <div>
                <p className="text-sm text-slate-400">Docker Image</p>
                <p>{instance.image}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Cpu className="text-purple-400" />
              <div>
                <p className="text-sm text-slate-400">CPU Limit</p>
                <p>{instance.cpu_limit} vCPU</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MemoryStick className="text-emerald-400" />
              <div>
                <p className="text-sm text-slate-400">Memory Limit</p>
                <p>{instance.memory_limit} MB</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
          <h2 className="mb-5 text-lg font-semibold">Instance Information</h2>

          <div className="space-y-5">
            <div>
              <p className="text-sm text-slate-400">Instance ID</p>
              <p>#{instance.id}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Owner ID</p>
              <p>{instance.owner_id}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Container ID</p>
              <div className="flex items-center gap-2">
                <p className="break-all text-sm">
                  {instance.container_id || "Not available"}
                </p>
                {instance.container_id && (
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(instance.container_id!)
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
                <Calendar size={15} /> Created At
              </p>
              <p>{new Date(instance.created_at).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
