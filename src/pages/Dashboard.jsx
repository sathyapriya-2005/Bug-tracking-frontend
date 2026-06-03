import React, { useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import api from "../api/axios.js";

function StatCard({ label, value, className, testId }) {
  return (
    <div className={`stat-card ${className}`} data-testid={testId}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? "—"}</div>
    </div>
  );
}

export default function Dashboard() {
  const { state, dispatch } = useApp();
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [analyticsRes, issuesRes, projectsRes] = await Promise.all([
          api.get("/api/analytics/issues").catch(() => null),
          api.get("/api/issues?limit=5"),
          api.get("/api/projects?limit=5"),
        ]);

        if (analyticsRes) {
          dispatch({ type: "SET_ANALYTICS", payload: analyticsRes.data.data });
        }
        setRecentIssues(issuesRes.data.data || []);
        dispatch({ type: "SET_PROJECTS", payload: projectsRes.data.data || [] });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const analytics = state.analytics;
  const role = state.user?.role;

  const chartData = analytics
    ? [
        { label: "Open", value: analytics.openIssues, color: "#3b82f6" },
        { label: "In Progress", value: analytics.inProgressIssues, color: "#f59e0b" },
        { label: "Testing", value: analytics.testingIssues, color: "#8b5cf6" },
        { label: "Resolved", value: analytics.resolvedIssues, color: "#10b981" },
        { label: "Closed", value: analytics.closedIssues, color: "#6b7280" },
      ]
    : [];

  const maxVal = Math.max(...chartData.map((d) => d.value || 0), 1);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span style={{ color: "#6b7280", fontSize: "0.9rem" }}>
          Welcome back, <strong>{state.user?.name}</strong>
        </span>
      </div>

      {/* Analytics cards */}
      <div className="stats-grid" data-testid="analytics-container">
        <StatCard label="Total Issues" value={analytics?.totalIssues} className="blue" testId="total-issue-card" />
        <StatCard label="Open Issues" value={analytics?.openIssues} className="red" testId="open-issues-card" />
        <StatCard label="In Progress" value={analytics?.inProgressIssues} className="orange" testId="in-progress-card" />
        <StatCard label="Resolved" value={analytics?.resolvedIssues} className="green" testId="resolved-card" />
        <StatCard label="Closed" value={analytics?.closedIssues} className="purple" testId="closed-issue-card" />
        <StatCard
          label="Active Projects"
          value={state.projects.filter((p) => p.status === "active").length}
          className="blue"
          testId="active-project-card"
        />
      </div>

      {/* Chart */}
      {analytics && (
        <div className="card" data-testid="issue-analytics-chart">
          <h3 style={{ marginBottom: 16, fontWeight: 700, fontSize: "1rem" }}>Issue Status Overview</h3>
          <div className="chart-bars">
            {chartData.map((bar) => (
              <div className="chart-bar-wrap" key={bar.label}>
                <div className="chart-bar-val">{bar.value}</div>
                <div
                  className="chart-bar"
                  style={{
                    height: `${(bar.value / maxVal) * 90}px`,
                    background: bar.color,
                  }}
                />
                <div className="chart-bar-label">{bar.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="card" data-testid="recent-activity-section">
        <h3 style={{ marginBottom: 16, fontWeight: 700, fontSize: "1rem" }}>Recent Issues</h3>
        {recentIssues.length === 0 ? (
          <div className="empty">No recent issues</div>
        ) : (
          <ul className="activity-list">
            {recentIssues.map((issue) => (
              <li className="activity-item" key={issue._id}>
                <div className="activity-dot" />
                <div>
                  <strong>{issue.issueId}</strong> — {issue.title}
                  <span style={{ marginLeft: 8 }}>
                    <span className={`badge badge-${issue.status}`}>{issue.status}</span>
                  </span>
                  <span style={{ marginLeft: 8 }}>
                    <span className={`badge badge-${issue.priority}`}>{issue.priority}</span>
                  </span>
                  <div style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: 2 }}>
                    {issue.project?.title} • Reported by {issue.reportedBy?.name}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Active Projects */}
      <div className="card">
        <h3 style={{ marginBottom: 16, fontWeight: 700, fontSize: "1rem" }}>Active Projects</h3>
        {state.projects.filter((p) => p.status === "active").length === 0 ? (
          <div className="empty">No active projects</div>
        ) : (
          <ul className="activity-list">
            {state.projects
              .filter((p) => p.status === "active")
              .map((p) => (
                <li className="activity-item" key={p._id}>
                  <div className="activity-dot" style={{ background: "#10b981" }} />
                  <div>
                    <strong>{p.projectId}</strong> — {p.title}
                    <div style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: 2 }}>
                      Owner: {p.owner?.name} • {p.members?.length || 0} members
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}
