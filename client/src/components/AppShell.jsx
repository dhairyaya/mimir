import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { STATUSES } from "../lib/status.js";

function SidebarContent({
  collapsed,
  status,
  setStatus,
  onNavigate,
  onClose,
  closeButtonRef,
}) {
  const { user, signOut } = useAuth();
  const initials = (user?.name || "JR")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const filterClass = (active) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
      active
        ? "bg-slate-100 text-slate-950"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
    } ${collapsed ? "justify-center" : ""}`;

  return (
    <>
      <div
        className={`flex h-16 shrink-0 items-center border-b border-slate-200 ${
          collapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-600 text-white">
            <Radar className="h-5 w-5" aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight">Job Radar</span>
          )}
        </Link>
        {onClose && (
          <button
            type="button"
            ref={closeButtonRef}
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          {!collapsed && (
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>
          )}
          <NavLink
            to="/"
            end
            onClick={onNavigate}
            title={collapsed ? "Overview" : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              } ${collapsed ? "justify-center" : ""}`
            }
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && "Overview"}
          </NavLink>
        </div>

        <div>
          {!collapsed && (
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Pipeline
            </p>
          )}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setStatus("all");
                onNavigate?.();
              }}
              title={collapsed ? "All roles" : undefined}
              className={filterClass(status === "all")}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  status === "all" ? "bg-indigo-600" : "bg-slate-300"
                }`}
                aria-hidden="true"
              />
              {!collapsed && "All roles"}
            </button>

            {STATUSES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setStatus(item.value);
                  onNavigate?.();
                }}
                title={collapsed ? item.label : undefined}
                className={filterClass(status === item.value)}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`}
                  aria-hidden="true"
                />
                {!collapsed && item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-200 p-3">
        <div
          className={`flex items-center gap-3 rounded-lg px-2 py-2 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
            {initials}
          </span>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        {collapsed && (
          <button
            type="button"
            onClick={signOut}
            className="mt-1 flex w-full justify-center rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
}

export default function AppShell() {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      closeButtonRef.current?.focus();
    } else if (wasOpen.current) {
      menuButtonRef.current?.focus();
    }
    wasOpen.current = mobileOpen;
  }, [mobileOpen]);

  const initials = (user?.name || "JR")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? "w-20" : "w-64"
        }`}
        aria-label="Sidebar"
      >
        <SidebarContent collapsed={collapsed} status={status} setStatus={setStatus} />
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <SidebarContent
          collapsed={false}
          status={status}
          setStatus={setStatus}
          onNavigate={() => setMobileOpen(false)}
          onClose={() => setMobileOpen(false)}
          closeButtonRef={closeButtonRef}
        />
      </aside>

      <div
        inert={mobileOpen}
        className={`transition-[padding] duration-200 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              ref={menuButtonRef}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:inline-flex"
              onClick={() => setCollapsed((current) => !current)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div className="relative min-w-0 flex-1 sm:max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search company or role..."
                aria-label="Search roles"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                aria-label="Filter by status"
                className="hidden rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 sm:block"
              >
                <option value="all">All statuses</option>
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>

              <span
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white"
                title={user?.email}
              >
                {initials}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet context={{ search, status, setSearch, setStatus }} />
        </main>
      </div>
    </div>
  );
}
