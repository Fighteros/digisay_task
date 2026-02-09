import React from "react";
import { useGetTaskStatsQuery } from "../../features/api/tasksApi";

export function DashboardPage() {
  const { data, isLoading, isError } = useGetTaskStatsQuery();

  const total = data?.total_tasks ?? 0;
  const completed = data?.completed_tasks ?? 0;
  const pending = data?.pending_tasks ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>

      {isLoading && <p className="text-slate-500">Loading stats...</p>}
      {isError && (
        <p className="text-red-600 text-sm">Failed to load statistics.</p>
      )}

      {!isLoading && !isError && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          <StatCard label="Total Tasks" value={total} />
          <StatCard label="Completed Tasks" value={completed} />
          <StatCard label="Pending Tasks" value={pending} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg bg-white shadow p-6 flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className="text-3xl font-semibold text-slate-900">{value}</span>
    </div>
  );
}
