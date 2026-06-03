import React, { useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import api from "../api/axios.js";

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default function IssuesPage() {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [showStatus, setShowStatus] = useState(null);
  const [error, setError] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [form, setForm] = useState({
    title: "", description: "", projectId: "", assignedTo: "",
    priority: "medium", severity: "minor", status: "open", dueDate: ""
  });
  const limit = 10;
  const role = state.user?.role;
  const canManage = ["admin", "manager"].includes(role);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);
      if (priorityFilter) params.append("priority", priorityFilter);
      if (severityFilter) params.append("severity", severityFilter);
      const res = await api.get(`/api/issues?${params}`);
      dispatch({ type: "SET_ISSUES", payload: res.data.data || [] });
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIssues(); }, [page, statusFilter, priorityFilter, severityFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchIssues();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (!payload.dueDate) delete payload.dueDate;
      const res = await api.post("/api/issues", payload);
      dispatch({ type: "ADD_ISSUE", payload: res.data.data });
      setShowCreate(false);
      setForm({ title: "", description: "", projectId: "", assignedTo: "", priority: "medium", severity: "minor", status: "open", dueDate: "" });
      fetchIssues();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create issue");
    }
  };

  const handleStatusChange = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.patch(`/api/issues/${showStatus.issueId}/status`, { status: newStatus });
      dispatch({ type: "UPDATE_ISSUE", payload: { ...showStatus, status: newStatus } });
      setShowStatus(null);
      setNewStatus("");
      fetchIssues();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (issueId) => {
    if (!confirm("Delete this issue?")) return;
    try {
      await api.delete(`/api/issues/${issueId}`);
      fetchIssues();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Issues</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + New Issue
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 8 }}>
          <input
            className="form-control"
            placeholder="Search issues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="issue-search"
          />
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>
        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          data-testid="issue-filter"
        >
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="testing">Testing</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select
          className="form-control"
          value={priorityFilter}
          onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <select
          className="form-control"
          value={severityFilter}
          onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Severity</option>
          <option value="minor">Minor</option>
          <option value="major">Major</option>
          <option value="critical">Critical</option>
          <option value="blocker">Blocker</option>
        </select>
        <span style={{ color: "#6b7280", fontSize: "0.85rem" }}>{total} total</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : (
            <table data-testid="issue-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Project</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.issues.length === 0 ? (
                  <tr><td colSpan={8} className="empty">No issues found</td></tr>
                ) : (
                  state.issues.map((issue) => (
                    <tr key={issue._id} data-testid="issue-row">
                      <td><code>{issue.issueId}</code></td>
                      <td><strong>{issue.title}</strong></td>
                      <td>{issue.project?.title || "—"}</td>
                      <td>{issue.assignedTo?.name || "Unassigned"}</td>
                      <td><span className={`badge badge-${issue.priority}`}>{issue.priority}</span></td>
                      <td><span className={`badge badge-${issue.severity}`}>{issue.severity}</span></td>
                      <td><span className={`badge badge-${issue.status?.replace(" ", "-")}`}>{issue.status}</span></td>
                      <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setShowStatus(issue); setNewStatus(issue.status); setError(""); }}
                        >
                          Status
                        </button>
                        {canManage && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(issue.issueId)}>
                            Del
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} data-testid="pagination-prev">
            ← Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} data-testid="pagination-next">
            Next →
          </button>
        </div>
      </div>

      {/* Create Issue Modal */}
      {showCreate && (
        <Modal title="Create Issue" onClose={() => setShowCreate(false)}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Project ID * (e.g. PROJ1001)</label>
              <input className="form-control" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Assign To (User ID)</label>
              <input className="form-control" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} placeholder="e.g. USR1011" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Severity</label>
                <select className="form-control" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                  <option value="minor">Minor</option>
                  <option value="major">Major</option>
                  <option value="critical">Critical</option>
                  <option value="blocker">Blocker</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="form-control" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Change Status Modal */}
      {showStatus && (
        <Modal title={`Update Status — ${showStatus.issueId}`} onClose={() => setShowStatus(null)}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleStatusChange}>
            <div className="form-group">
              <label className="form-label">Current Status</label>
              <span className={`badge badge-${showStatus.status}`}>{showStatus.status}</span>
            </div>
            <div className="form-group">
              <label className="form-label">New Status</label>
              <select className="form-control" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} required>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="testing">Testing</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowStatus(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Update</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
