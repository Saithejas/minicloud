
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { instanceApi } from "../services/api";

export default function CreateInstance() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [image, setImage] = useState<"python:3.12-slim">("python:3.12-slim");
  const [cpu, setCpu] = useState(1);
  const [memory, setMemory] = useState(512);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await instanceApi.create({
        name,
        image,
        cpu_limit: cpu,
        memory_limit: memory,
      });

      navigate("/instances");
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to create instance."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Create Instance</h1>
        <p className="mt-2 text-slate-400">
          Configure and launch a new compute instance.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-800 bg-slate-950 p-6"
      >
        {error && (
          <p className="rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Instance Name
          </label>
          <input
            required
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9-]+"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="my-cloud-instance"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
          />
          <p className="mt-1 text-xs text-slate-500">
            Lowercase letters, numbers and hyphens only.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Docker Image
          </label>
          <select
            value={image}
            onChange={() => setImage("python:3.12-slim")}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
          >
            <option value="python:3.12-slim">Python 3.12 Slim</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            CPU Limit (vCPU)
          </label>
          <select
            value={cpu}
            onChange={(e) => setCpu(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
          >
            <option value={1}>1 vCPU</option>
            <option value={2}>2 vCPU</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Memory Limit (MB)
          </label>
          <select
            value={memory}
            onChange={(e) => setMemory(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
          >
            <option value={128}>128 MB</option>
            <option value={256}>256 MB</option>
            <option value={512}>512 MB</option>
            <option value={1024}>1024 MB</option>
            <option value={2048}>2048 MB</option>
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/instances")}
            className="flex-1 rounded-lg border border-slate-700 p-3 text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Instance"}
          </button>
        </div>
      </form>
    </div>
  );
}
