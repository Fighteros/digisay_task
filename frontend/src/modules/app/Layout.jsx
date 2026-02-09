import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";

export function Layout() {
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-slate-100">
        <div className="px-6 py-4 text-lg font-semibold border-b border-slate-800">
          Task Manager
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
          <SidebarLink to="/dashboard" label="Dashboard" />
          <SidebarLink to="/tasks" label="My Tasks" />
          <SidebarLink to="/tasks/create" label="Create Task" />
          <SidebarLink to="/analytics" label="Analytics & Reports" />
        </nav>
        <button
          type="button"
          onClick={handleLogout}
          className="m-3 mb-4 rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-100 hover:bg-slate-800"
        >
          Logout
        </button>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden flex items-center justify-between bg-slate-900 px-4 py-3 text-slate-100">
          <span className="font-semibold">Task Manager</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-slate-700 px-2 py-1 text-xs"
          >
            Logout
          </button>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center rounded-md px-3 py-2 hover:bg-slate-800 ${
          isActive ? "bg-slate-800 text-white" : "text-slate-300"
        }`
      }
    >
      <span>{label}</span>
    </NavLink>
  );
}
