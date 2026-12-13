"use client";

import { useEffect, useState } from "react";
import { AnalyticsChart } from "../../../components/AnalyticsChart";

type ChartPoint = {
    date: string;
    views: number;
    messages: number;
};

type ViewRow = {
    id: string;
    createdAt: string;
    ip: string | null;
    city: string | null;
    region: string | null;
    country: string | null;
    userAgent: string | null;
};

type MessageRow = {
    id: string;
    name: string;
    email: string;
    createdAt: string;
};

type RangeData = {
    chart: ChartPoint[];
    latestViews: ViewRow[];
    latestMessages: MessageRow[];
    locations: [string, number][];
};

type AnalyticsResponse = {
    d7: RangeData;
    d15: RangeData;
};

function stamp(value: string) {
    return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function Analytics() {
    const [data, setData] = useState<AnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

                const res = await fetch(`/api/dashboard/analytics?timeZone=${encodeURIComponent(timeZone)}`,
                    { cache: "no-store" }
                );

                if (!res.ok)
                    throw new Error("Request failed");

                const json: AnalyticsResponse = await res.json();

                if (!cancelled) {
                    setData(json);
                    setError(false);
                }
            }
            catch (e) {
                console.error("Failed to load analytics", e);

                if (!cancelled)
                    setError(true);
            }
            finally {
                if (!cancelled)
                    setLoading(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-transparent">Loading analytics...&nbsp;
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="p-8">
                <p className="text-slate-500">Failed to load analytics.</p>
            </div>
        );
    }

    const { d7, d15 } = data;

    return (
        <main className="p-5 md:p-8">
            <p className="text-sm text-indigo-600">Insights</p>

            <h1 className="mt-1 text-3xl font-bold">Analytics</h1>

            <div className="mt-7 grid gap-6 xl:grid-cols-2">
                <div className="panel p-5">
                    <h2 className="font-bold">Last 7 days</h2>

                    <AnalyticsChart data={d7.chart} />
                </div>

                <div className="panel p-5">
                    <h2 className="font-bold">Last 15 days</h2>

                    <AnalyticsChart data={d15.chart} />
                </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <div className="panel p-5">
                    <h2 className="font-bold">Top locations, last 15 days</h2>
                    <div className="mt-4 divide-y divide-slate-100">
                        {d15.locations.map(([place, count]) => (
                            <div key={place} className="flex justify-between gap-3 py-3 text-xs">
                                <span className="text-slate-600">{place}</span>
                                <span className="text-slate-400">{count} view{count === 1 ? "" : "s"}</span>
                            </div>
                        ))}
                        {!d15.locations.length && <p className="py-4 text-sm text-slate-400">No views recorded yet.</p>}
                    </div>
                </div>

                <div className="panel p-5">
                    <h2 className="font-bold">Recent messages</h2>

                    <div className="mt-4 divide-y divide-slate-100">
                        {
                            d7.latestMessages.map((message) => (
                                <div key={message.id} className="flex justify-between gap-3 py-3 text-xs">
                                    <span className="truncate text-slate-600">{message.name} ({message.email})</span>

                                    <span className="shrink-0 text-slate-400">Sent{" "}{stamp(message.createdAt)}</span>
                                </div>
                            ))}

                        {
                            !d7.latestMessages.length && (
                                <p className="py-4 text-sm text-slate-400">No messages yet.</p>
                            )
                        }
                    </div>
                </div>
            </div>

            <div className="panel mt-6 overflow-x-auto p-5">
                <h2 className="font-bold">Recent visitors</h2>
                <table className="mt-4 w-full min-w-[640px] text-left text-xs">
                    <thead className="text-slate-400">
                        <tr><th className="py-2">IP address</th><th>Location</th><th>Device</th><th>Time</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                        {d7.latestViews.map((view) => (
                            <tr key={view.id}>
                                <td className="py-3 font-mono">{view.ip || "Not recorded"}</td>
                                <td>{[view.city, view.region, view.country].filter(Boolean).join(", ") || "Unknown"}</td>
                                <td className="max-w-64 truncate" title={view.userAgent || ""}>{view.userAgent || "Unknown"}</td>
                                <td className="whitespace-nowrap">{stamp(view.createdAt)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!d7.latestViews.length && <p className="py-4 text-sm text-slate-400">No views recorded yet.</p>}
            </div>
        </main>
    );
}