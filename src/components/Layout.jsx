import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

export default function Layout() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const role = state.user?.role;
  const canViewAnalytics = ["admin", "manager"].includes(role);

  return (
    <div className="layout">
      <aside className="sidebar" data-testid="navbar">
        <div className="sidebar-logo">🐛 IssueTracker</div>
        <nav>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            data-testid="dashboard-link"
          >
            📊 Dashboard
          </NavLink>
          <NavLink
            to="/users"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            data-testid="users-link"
          >
            👥 Users
          </NavLink>
          <NavLink
            to="/projects"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            data-testid="projects-link"
          >
            📁 Projects
          </NavLink>
          <NavLink
            to="/issues"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            data-testid="issues-link"
          >
            🔖 Issues
          </NavLink>
          <NavLink
            to="/comments"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            data-testid="comments-link"
          >
            💬 Comments
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          {state.user && (
            <div style={{ marginBottom: 10, fontSize: "0.8rem", color: "#a0aec0" }}>
              <div style={{ color: "#e2e8f0", fontWeight: 600 }}>{state.user.name}</div>
              <span className={`badge badge-${role}`}>{role}</span>
            </div>
          )}
          <button className="btn btn-danger btn-sm" onClick={handleLogout} data-testid="logout-btn">
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
