
import { useEffect, useState } from "react";
import { Activity, Cpu, HardDrive, RefreshCw, Server } from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import { instanceApi } from "../services/api";
import type { Instance } from "../services/api";

interface Metrics {
    status: string;
    cpu_percent: number;
    memory_usage_mb: number;
    memory_limit_mb: number;
    memory_percent: number;
}

interface MonitoredInstance {
    instance: Instance;
    metrics: Metrics | null;
    error?: string;
}

export default function Monitoring() {
    const [data, setData] = useState<MonitoredInstance[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [history, setHistory] = useState<
        { time: string; cpu: number; memory: number }[]
    >([]);

    const fetchMetrics = async (initial = false) => {
        if (initial) setLoading(true);
        else setRefreshing(true);

        try {
            const response = await instanceApi.getAll();
            const instances: Instance[] = response.data;

            const results = await Promise.all(
                instances.map(async (instance) => {
                    try {
                        const metricsResponse = await instanceApi.getMetrics(instance.id);

                        return {
                            instance,
                            metrics: metricsResponse.data as Metrics,
                        };
                    } catch {
                        return {
                            instance,
                            metrics: null,
                            error: "Metrics unavailable",
                        };
                    }
                })
            );

            setData(results);

            const available = results.filter(
                (item) => item.metrics !== null
            );

            if (available.length > 0) {
                const cpu =
                    available.reduce(
                        (sum, item) => sum + item.metrics!.cpu_percent,
                        0
                    ) / available.length;

                const memory =
                    available.reduce(
                        (sum, item) => sum + item.metrics!.memory_percent,
                        0
                    ) / available.length;

                setHistory((previous) =>
                    [
                        ...previous,
                        {
                            time: new Date().toLocaleTimeString(),
                            cpu: Number(cpu.toFixed(2)),
                            memory: Number(memory.toFixed(2)),
                        },
                    ].slice(-20)
                );
            }
        } catch {
            setData([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchMetrics(true);

        const interval = window.setInterval(() => {
            fetchMetrics();
        }, 5000);

        return () => window.clearInterval(interval);
    }, []);

    const runningInstances = data.filter(
        (item) => item.metrics?.status === "running"
    );

    const running = runningInstances.length;

    const totalMemory = runningInstances.reduce(
        (sum, item) => sum + (item.metrics?.memory_usage_mb ?? 0),
        0
    );

    const averageCpu =
        runningInstances.length > 0
            ? runningInstances.reduce(
                (sum, item) => sum + (item.metrics?.cpu_percent ?? 0),
                0
            ) / runningInstances.length
            : 0;
    if (loading) {
        return <p className="text-slate-400">Loading monitoring data...</p>;
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Monitoring</h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Live Docker container resource metrics.
                    </p>
                </div>

                <button
                    onClick={() => fetchMetrics()}
                    disabled={refreshing}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    title="Total Instances"
                    value={String(data.length)}
                    icon={Server}
                    color="text-blue-400"
                />

                <MetricCard
                    title="Running"
                    value={String(running)}
                    icon={Activity}
                    color="text-emerald-400"
                />

                <MetricCard
                    title="Average CPU"
                    value={`${averageCpu.toFixed(2)}%`}
                    icon={Cpu}
                    color="text-purple-400"
                />

                <MetricCard
                    title="Memory Used"
                    value={`${totalMemory.toFixed(2)} MB`}
                    icon={HardDrive}
                    color="text-orange-400"
                />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
                <h2 className="text-lg font-semibold text-white">
                    Resource Usage History
                </h2>
                <p className="mb-6 mt-1 text-sm text-slate-400">
                    Average CPU and memory utilization across monitored instances.
                </p>

                {history.length === 0 ? (
                    <p className="py-12 text-center text-slate-500">
                        Waiting for metrics...
                    </p>
                ) : (
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="monitorCpu" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="monitorMemory" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                                <XAxis dataKey="time" stroke="#64748b" />
                                <YAxis stroke="#64748b" unit="%" />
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
                                    name="CPU"
                                    stroke="#60a5fa"
                                    fill="url(#monitorCpu)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="memory"
                                    name="Memory"
                                    stroke="#c084fc"
                                    fill="url(#monitorMemory)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="border-b border-slate-800 p-6">
                    <h2 className="text-lg font-semibold text-white">
                        Container Metrics
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Individual resource usage for each instance.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="px-6 py-4">Instance</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">CPU</th>
                                <th className="px-6 py-4">Memory</th>
                                <th className="px-6 py-4">Memory Limit</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-800">
                            {data.map(({ instance, metrics, error }) => (
                                <tr key={instance.id} className="hover:bg-slate-900">
                                    <td className="px-6 py-4">
                                        {(() => {
                                            const status = metrics?.status ?? "unavailable";

                                            const statusStyles: Record<string, string> = {
                                                running: "bg-emerald-500/10 text-emerald-400",
                                                exited: "bg-slate-500/10 text-slate-400",
                                                stopped: "bg-slate-500/10 text-slate-400",
                                                unavailable: "bg-red-500/10 text-red-400",
                                            };

                                            return (
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${error
                                                            ? statusStyles.unavailable
                                                            : statusStyles[status] ??
                                                            "bg-yellow-500/10 text-yellow-400"
                                                        }`}
                                                >
                                                    {error ? "Unavailable" : status}
                                                </span>
                                            );
                                        })()}
                                    </td>
                                    <td className="px-6 py-4">
                                        {metrics ? (
                                            <div className="min-w-28">
                                                <div className="mb-1 flex justify-between text-xs text-slate-300">
                                                    <span>{metrics.cpu_percent}%</span>
                                                </div>
                                                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                                                    <div
                                                        className="h-full rounded-full bg-blue-500 transition-all"
                                                        style={{
                                                            width: `${Math.min(Math.max(metrics.cpu_percent, 0), 100)}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ) : "—"}
                                    </td>
                                    <td className="px-6 py-4 text-slate-300">
                                        {metrics ? `${metrics.cpu_percent}%` : "—"}
                                    </td>
                                    <td className="px-6 py-4">
                                        {metrics ? (
                                            <div className="min-w-32">
                                                <div className="mb-1 flex justify-between text-xs text-slate-300">
                                                    <span>{metrics.memory_usage_mb} MB</span>
                                                    <span>{metrics.memory_percent}%</span>
                                                </div>

                                                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                                                    <div
                                                        className="h-full rounded-full bg-purple-500 transition-all"
                                                        style={{
                                                            width: `${Math.min(Math.max(metrics.memory_percent, 0), 100)}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ) : "—"}
                                    </td>
                                    <td className="px-6 py-4 text-slate-300">
                                        {metrics ? `${metrics.memory_limit_mb} MB` : "—"}
                                    </td>
                                </tr>
                            ))}

                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">
                                        No instances available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function MetricCard({
    title,
    value,
    icon: Icon,
    color,
}: {
    title: string;
    value: string;
    icon: typeof Server;
    color: string;
}) {
    return (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{title}</p>
                <Icon size={20} className={color} />
            </div>
            <h2 className="mt-5 text-3xl font-bold text-white">{value}</h2>
        </div>
    );
}
