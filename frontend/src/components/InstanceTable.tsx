
import { Play, Square, RotateCcw, Trash2 } from "lucide-react";

export interface Instance {
  id: number;
  name: string;
  image: string;
  status: string;
  cpu: number;
  memory: number;
}

interface InstanceTableProps {
  instances: Instance[];
  onStart?: (id: number) => void;
  onStop?: (id: number) => void;
  onRestart?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export default function InstanceTable({
  instances,
  onStart,
  onStop,
  onRestart,
  onDelete,
}: InstanceTableProps) {
  if (instances.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-10 text-center">
        <p className="text-lg font-semibold text-white">
          No instances found
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Create your first compute instance to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900 text-xs uppercase text-slate-400">
          <tr>
            <th className="px-6 py-4">Instance</th>
            <th className="px-6 py-4">Image</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">CPU</th>
            <th className="px-6 py-4">Memory</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-800">
          {instances.map((instance) => {
            const isRunning = instance.status.toLowerCase() === "running";

            return (
              <tr key={instance.id} className="hover:bg-slate-900">
                <td className="px-6 py-4">
                  <p className="font-medium text-white">{instance.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    ID: {instance.id}
                  </p>
                </td>

                <td className="px-6 py-4 text-slate-400">
                  {instance.image}
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      isRunning
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {instance.status}
                  </span>
                </td>

                <td className="px-6 py-4 text-slate-300">
                  {instance.cpu} vCPU
                </td>

                <td className="px-6 py-4 text-slate-300">
                  {instance.memory} MB
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {!isRunning ? (
                      <button
                        onClick={() => onStart?.(instance.id)}
                        title="Start"
                        className="rounded-lg p-2 text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <Play size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={() => onStop?.(instance.id)}
                        title="Stop"
                        className="rounded-lg p-2 text-orange-400 hover:bg-orange-500/10"
                      >
                        <Square size={16} />
                      </button>
                    )}

                    <button
                      onClick={() => onRestart?.(instance.id)}
                      title="Restart"
                      className="rounded-lg p-2 text-blue-400 hover:bg-blue-500/10"
                    >
                      <RotateCcw size={16} />
                    </button>

                    <button
                      onClick={() => onDelete?.(instance.id)}
                      title="Delete"
                      className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
