
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Server,
  Activity,
  Cpu,
  HardDrive,
  ArrowRight,
} from "lucide-react";

import StatCard from "../components/StatCard";
import { instanceApi } from "../services/api";
import type { Instance } from "../services/api";

export default function Dashboard() {
  const [instances, setInstances] = useState<Instance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInstances = async () => {
      try {
        const response = await instanceApi.getAll();
        setInstances(response.data);
      } catch {
        setError("Unable to load dashboard data. Please log in again if your session expired.");
      } finally {
        setLoading(false);
      }
    };

    fetchInstances();
  }, []);

  const totalInstances = instances.length;

  const runningInstances = instances.filter(
    (instance) => instance.status === "running"
  ).length;

  const stoppedInstances = totalInstances - runningInstances;

  const totalCpu = instances.reduce(
    (total, instance) => total + instance.cpu_limit,
    0
  );

  const totalMemory = instances.reduce(
    (total, instance) => total + instance.memory_limit,
    0
  );

  const memoryDisplay =
    totalMemory >= 1024
      ? `${(totalMemory / 1024).toFixed(2)} GB`
      : `${totalMemory} MB`;

  const recentInstances = [...instances]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Instances",
      value: String(totalInstances),
      change: "Created instances",
      icon: Server,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Running Instances",
      value: String(runningInstances),
      change: `${stoppedInstances} not running`,
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Allocated CPU",
      value: `${totalCpu} vCPU`,
      change: "Across all instances",
      icon: Cpu,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Allocated Memory",
      value: memoryDisplay,
      change: "Across all instances",
      icon: HardDrive,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  if (loading) {
    return <p className="text-slate-400">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Overview</h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor and manage your cloud infrastructure.
          </p>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
          Platform Operational
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            icon={stat.icon}
            color={stat.color}
            bg={stat.bg}
          />
        ))}
      </div>

      {/* Resource allocation */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
        <h2 className="text-lg font-semibold text-white">
          Resource Allocation
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Configured CPU and memory limits across your instances.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-900 p-5">
            <div className="flex items-center gap-3">
              <Cpu className="text-purple-400" size={22} />
              <p className="text-sm text-slate-400">Total CPU Allocation</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {totalCpu} vCPU
            </p>
          </div>

          <div className="rounded-lg bg-slate-900 p-5">
            <div className="flex items-center gap-3">
              <HardDrive className="text-orange-400" size={22} />
              <p className="text-sm text-slate-400">Total Memory Allocation</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {memoryDisplay}
            </p>
          </div>
        </div>
      </div>

      {/* Recent instances */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Instances
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your latest compute instances.
            </p>
          </div>

          <Link
            to="/instances"
            className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {recentInstances.length === 0 ? (
          <div className="p-10 text-center">
            <Server className="mx-auto mb-3 text-slate-600" size={32} />
            <p className="text-slate-300">No instances created yet.</p>
            <Link
              to="/instances/create"
              className="mt-3 inline-block text-sm text-blue-400 hover:text-blue-300"
            >
              Create your first instance
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Instance</th>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">CPU</th>
                  <th className="px-6 py-4">Memory</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {recentInstances.map((instance) => (
                  <tr
                    key={instance.id}
                    className="transition hover:bg-slate-900"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/instances/${instance.id}`}
                        className="font-medium text-white hover:text-blue-400"
                      >
                        {instance.name}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        #{instance.id}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-400">
                      {instance.image}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${instance.status === "running"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-700 text-slate-300"
                          }`}
                      >
                        {instance.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      {instance.cpu_limit} vCPU
                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      {instance.memory_limit} MB
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
