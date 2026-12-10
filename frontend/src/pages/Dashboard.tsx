
import {
  Server,
  Activity,
  Cpu,
  HardDrive,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";

const stats = [
  {
    title: "Total Instances",
    value: "12",
    change: "+2 this week",
    icon: Server,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Running Instances",
    value: "08",
    change: "67% of total",
    icon: Activity,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    title: "CPU Usage",
    value: "42%",
    change: "Within limits",
    icon: Cpu,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    title: "Memory Usage",
    value: "3.2 GB",
    change: "Of 8 GB allocated",
    icon: HardDrive,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
];

const usageData = [
  { time: "09:00", cpu: 25, memory: 35 },
  { time: "10:00", cpu: 35, memory: 42 },
  { time: "11:00", cpu: 30, memory: 38 },
  { time: "12:00", cpu: 48, memory: 45 },
  { time: "13:00", cpu: 40, memory: 50 },
  { time: "14:00", cpu: 55, memory: 48 },
  { time: "15:00", cpu: 42, memory: 55 },
  { time: "16:00", cpu: 60, memory: 52 },
];

const recentInstances = [
  {
    name: "web-server-01",
    id: "i-001",
    image: "nginx:alpine",
    status: "Running",
    cpu: "2 vCPU",
    memory: "1 GB",
  },
  {
    name: "python-worker",
    id: "i-002",
    image: "python:3.12-slim",
    status: "Running",
    cpu: "1 vCPU",
    memory: "512 MB",
  },
  {
    name: "api-server",
    id: "i-003",
    image: "python:3.12-slim",
    status: "Stopped",
    cpu: "2 vCPU",
    memory: "2 GB",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor and manage your cloud infrastructure.
          </p>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
          Platform Operational
        </div>
      </div>

      {/* Statistics cards */}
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

      {/* Resource usage chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Resource Utilization
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              CPU and memory usage over time
            </p>
          </div>

          <div className="flex gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              CPU
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-purple-400" />
              Memory
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={usageData}>
              <defs>
                <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>

                <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />

              <XAxis
                dataKey="time"
                stroke="#64748b"
                tickLine={false}
              />

              <YAxis
                stroke="#64748b"
                tickLine={false}
                unit="%"
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#020617",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />

              <Area
                type="monotone"
                dataKey="cpu"
                stroke="#60a5fa"
                fill="url(#cpuGradient)"
                strokeWidth={2}
              />

              <Area
                type="monotone"
                dataKey="memory"
                stroke="#c084fc"
                fill="url(#memoryGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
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
              Your recently created compute instances
            </p>
          </div>

          <span className="text-sm text-blue-400">
            Latest
          </span>
        </div>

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
                    <p className="font-medium text-white">
                      {instance.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {instance.id}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-slate-400">
                    {instance.image}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        instance.status === "Running"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {instance.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-300">
                    {instance.cpu}
                  </td>

                  <td className="px-6 py-4 text-slate-300">
                    {instance.memory}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
