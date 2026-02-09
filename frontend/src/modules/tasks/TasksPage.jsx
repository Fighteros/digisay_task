import React, { useState, useMemo } from "react";
import {
  useListTasksQuery,
  useDeleteTaskMutation,
} from "../../features/api/tasksApi";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
];

export function TasksPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError, isFetching } = useListTasksQuery({
    search: debouncedSearch,
    status,
    page,
    limit,
  });

  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  // Debounce search client-side only. For a production app we might use a
  // dedicated hook.
  useMemo(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timeout);
  }, [search]);

  const tasks = data?.results ?? data ?? [];
  const count = data?.count ?? tasks.length;
  const totalPages = Math.max(1, Math.ceil(count / limit));

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await deleteTask(taskId).unwrap();
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">My Tasks</h1>
        <a
          href="/tasks/create"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
        >
          Create Task
        </a>
      </div>

      <div className="bg-white rounded-lg shadow p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by title or description..."
            className="w-full md:w-64 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />

          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="w-full md:w-48 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {isLoading && <p className="text-slate-500">Loading tasks...</p>}
        {isError && (
          <p className="text-red-600 text-sm">Failed to load tasks.</p>
        )}

        {!isLoading && !isError && tasks.length === 0 && (
          <p className="text-sm text-slate-500">No tasks available.</p>
        )}

        {!isLoading && !isError && tasks.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                  <th className="px-4 py-2">Title</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Created At</th>
                  <th className="px-4 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 font-medium text-slate-800">
                      {task.title}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {task.description?.slice(0, 80) || "-"}
                    </td>
                    <td className="px-4 py-2 text-slate-700">{task.status}</td>
                    <td className="px-4 py-2 text-slate-500">
                      {new Date(task.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right space-x-2">
                      {/* For brevity, edit navigates to the create page prefilled in a real app */}
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        disabled={isDeleting}
                        className="inline-flex items-center rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 text-xs text-slate-500">
            <span>
              Page {page} of {totalPages}
              {isFetching && " (updating...)"}
            </span>
            <div className="space-x-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-200 px-2 py-1 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-md border border-slate-200 px-2 py-1 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
