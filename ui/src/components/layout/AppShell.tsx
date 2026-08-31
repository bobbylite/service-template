import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { ThemeSwitch } from "../ui/ThemeSwitch";
import { useAuth } from "../../auth/use-auth";
import "./app-shell.css";

const NAV_ITEMS = [
  { to: "/chat", label: "Chat" },
  { to: "/admin", label: "Admin" },
  { to: "/metrics", label: "Metrics" },
];

export function AppShell(): React.ReactElement {
  const [collapsed, setCollapsed] = useState(false);
  const auth = useAuth();

  return (
    <div className="app-shell" data-collapsed={collapsed || undefined}>
      <aside className="app-shell__sidebar" aria-label="Primary">
        <button
          type="button"
          className="app-shell__collapse-toggle"
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
        >
          {collapsed ? "»" : "«"}
        </button>
        <nav>
          <ul className="app-shell__nav">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    isActive
                      ? "app-shell__nav-link app-shell__nav-link--active"
                      : "app-shell__nav-link"
                  }
                >
                  <span className="app-shell__nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="app-shell__main">
        <header className="app-shell__topbar">
          <h1 className="app-shell__title">Service Template</h1>
          <div className="app-shell__topbar-actions">
            <ThemeSwitch />
            <div className="app-shell__user-menu" aria-label="User menu">
              {auth.user?.displayName ?? "Signed out"}
            </div>
          </div>
        </header>

        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
