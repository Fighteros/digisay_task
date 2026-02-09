import React, { useState } from "react";
import {
  useCreateTaskMutation,
  useBulkCreateTasksMutation,
} from "../../features/api/tasksApi";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "in-progress", label: "In Progress" },
];

export function CreateTaskPage() {
  const [mode, setMode] = useState("single");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">Create Task</h1>
        <div className="inline-flex rounded-md bg-slate-100 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`rounded px-3 py-1 ${
              mode === "single"
                ? "bg-white text-slate-900 shadow"
                : "text-slate-600"
            }`}
          >
            Single
          </button>
          <button
            type="button"
            onClick={() => setMode("bulk")}
            className={`rounded px-3 py-1 ${
              mode === "bulk"
                ? "bg-white text-slate-900 shadow"
                : "text-slate-600"
            }`}
          >
            Bulk
          </button>
        </div>
      </div>

      {mode === "single" ? <SingleTaskForm /> : <BulkTaskForm />}
    </div>
  );
}

function SingleTaskForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [createTask, { isLoading, error, isSuccess }] = useCreateTaskMutation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title) return;
    try {
      await createTask({ title, description, status }).unwrap();
      setTitle("");
      setDescription("");
      setStatus("pending");
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg bg-white p-6 shadow"
    >
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">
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

      {error && (
        <p className="text-sm text-red-600">Failed to create task.</p>
      )}
      {isSuccess && !error && (
        <p className="text-sm text-emerald-600">Task created successfully.</p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-60"
      >
        {isLoading ? "Creating..." : "Create Task"}
      </button>
    </form>
  );
}

function BulkTaskForm() {
  const [rows, setRows] = useState([
    { id: 1, title: "", description: "", status: "pending" },
  ]);
  const [bulkCreate, { isLoading, error, isSuccess }] =
    useBulkCreateTasksMutation();

  const handleChange = (id, field, value) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddRow = () => {
    setRows((current) => [
      ...current,
      {
        id: current.length ? current[current.length - 1].id + 1 : 1,
        title: "",
        description: "",
        status: "pending",
      },
    ]);
  };

  const handleRemoveRow = (id) => {
    setRows((current) => current.filter((row) => row.id !== id));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const tasks = rows
      .filter((row) => row.title.trim())
      .map(({ id, ...rest }) => rest);
    if (!tasks.length) return;

    try {
      await bulkCreate(tasks).unwrap();
      setRows([{ id: 1, title: "", description: "", status: "pending" }]);
    } catch (err) {
      console.error("Bulk create failed", err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg bg-white p-6 shadow"
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
              <th className="px-3 py-2">Title</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.title}
                    onChange={(e) =>
                      handleChange(row.id, "title", e.target.value)
                    }
                    className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) =>
                      handleChange(row.id, "description", e.target.value)
                    }
                    className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </td>
                <td className="px-3 py-2">
                  <select
                    value={row.status}
                    onChange={(e) =>
                      handleChange(row.id, "status", e.target.value)
                    }
                    className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(row.id)}
                    className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handleAddRow}
          className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Add Row
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-60"
        >
          {isLoading ? "Creating..." : "Create Tasks"}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-600">Bulk create failed.</p>
      )}
      {isSuccess && !error && (
        <p className="text-sm text-emerald-600">
          Tasks created successfully.
        </p>
      )}
    </form>
  );
}
