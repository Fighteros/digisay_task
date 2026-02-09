import React, { useState } from "react";
import {
  useGetAnalyticsSummaryQuery,
  useLazyExportTasksQuery,
} from "../../features/api/tasksApi";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
];

export function AnalyticsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading, isError, refetch } = useGetAnalyticsSummaryQuery(
    { from, to, status },
    { skip: !from && !to && !status },
  );

  const [triggerExport, { isFetching: isExporting }] = useLazyExportTasksQuery();

  const handleSubmit = (event) => {
    event.preventDefault();
    refetch();
  };

  const handleDownload = async () => {
    try {
      const blob = await triggerExport({ from, to, status }).unwrap();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tasks_export.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed", err);
    }
  };

  const total = data?.total_tasks ?? 0;
  const completed = data?.completed_tasks ?? 0;
  const pending = data?.pending_tasks ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">
        Analytics &amp; Reports
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-lg bg-white p-4 shadow md:grid-cols-4 md:items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700">
            From
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="flex-1 rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {isExporting ? "Downloading..." : "Download"}
          </button>
        </div>
      </form>

      {isLoading && (
        <p className="text-sm text-slate-500">Loading summary...</p>
      )}
      {isError && (
        <p className="text-sm text-red-600">Failed to load summary.</p>
      )}

      {!isLoading && !isError && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          <SummaryCard label="Total Tasks" value={total} />
          <SummaryCard label="Completed Tasks" value={completed} />
          <SummaryCard label="Pending Tasks" value={pending} />
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-lg bg-white p-6 shadow flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className="text-3xl font-semibold text-slate-900">{value}</span>
    </div>
  );
}
