
import {
  Play,
  Square,
  RotateCcw,
  Trash2,
  Server,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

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
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-800">
          <Server size={26} className="text-slate-400" />
        </div>

        <h3 className="mt-5 text-lg font-semibold text-white">
          No instances found
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Create your first compute instance to get started.
        </p>

        <Link
          to="/instances/create"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          Create Instance
          <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900">
            <tr className="text-xs uppercase tracking-wider text-slate-400">
              <th className="px-6 py-4 font-medium">Instance</th>
              <th className="px-6 py-4 font-medium">Image</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">CPU</th>
              <th className="px-6 py-4 font-medium">Memory</th>
              <th className="px-6 py-4 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {instances.map((instance) => {
              const status = instance.status.toLowerCase();
              const isRunning = status === "running";
              const isStopped = ["exited", "stopped"].includes(status);

              return (
                <tr
                  key={instance.id}
                  className="transition-colors hover:bg-slate-900/70"
                >
                  <td className="px-6 py-5">
                    <Link
                      to={`/instances/${instance.id}`}
                      className="group inline-flex items-center gap-2 font-semibold text-white hover:text-blue-400"
                    >
                      {instance.name}
                      <ArrowUpRight
                        size={14}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </Link>

                    <p className="mt-1 text-xs text-slate-500">
                      ID: #{instance.id}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-300">
                      {instance.image}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${isRunning
                          ? "bg-emerald-500/10 text-emerald-400"
                          : isStopped
                            ? "bg-slate-700/70 text-slate-300"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${isRunning
                            ? "bg-emerald-400"
                            : isStopped
                              ? "bg-slate-400"
                              : "bg-amber-400"
                          }`}
                      />
                      {instance.status}
                    </span>
                  </td>

                  <td className="px-6 py-5 text-slate-300">
                    {instance.cpu} vCPU
                  </td>

                  <td className="px-6 py-5 text-slate-300">
                    {instance.memory} MB
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center justify-end gap-1">
                      {isRunning ? (
                        <button
                          onClick={() => onStop?.(instance.id)}
                          title="Stop instance"
                          aria-label={`Stop ${instance.name}`}
                          className="rounded-lg p-2 text-orange-400 transition-colors hover:bg-orange-500/10"
                        >
                          <Square size={17} />
                        </button>
                      ) : (
                        <button
                          onClick={() => onStart?.(instance.id)}
                          title="Start instance"
                          aria-label={`Start ${instance.name}`}
                          disabled={!isStopped}
                          className="rounded-lg p-2 text-emerald-400 transition-colors hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Play size={17} />
                        </button>
                      )}

                      <button
                        onClick={() => onRestart?.(instance.id)}
                        title="Restart instance"
                        aria-label={`Restart ${instance.name}`}
                        disabled={!isRunning}
                        className="rounded-lg p-2 text-blue-400 transition-colors hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <RotateCcw size={17} />
                      </button>

                      <button
                        onClick={() => onDelete?.(instance.id)}
                        title="Delete instance"
                        aria-label={`Delete ${instance.name}`}
                        className="rounded-lg p-2 text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
