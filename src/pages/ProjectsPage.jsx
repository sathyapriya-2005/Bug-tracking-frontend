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

export default function ProjectsPage() {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [form, setForm] = useState({ title: "", category: "", description: "", status: "active" });
  const [assignForm, setAssignForm] = useState({ issueId: "", userId: "" });
  const [error, setError] = useState("");
  const limit = 10;

  const role = state.user?.role;
  const canManage = ["admin", "manager"].includes(role);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);
      const res = await api.get(`/api/projects?${params}`);
      dispatch({ type: "SET_PROJECTS", payload: res.data.data || [] });
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, [page, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProjects();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/api/projects", form);
      dispatch({ type: "ADD_PROJECT", payload: res.data.data });
      setShowCreate(false);
      setForm({ title: "", category: "", description: "", status: "active" });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    }
  };

  const handleDelete = async (projectId) => {
    if (!confirm("Delete this project?")) return;
    try {
      await api.delete(`/api/projects/${projectId}`);
      fetchProjects();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.patch(`/api/issues/${assignForm.issueId}/assign`, { userId: assignForm.userId });
      setShowAssign(false);
      setAssignForm({ issueId: "", userId: "" });
      alert("Issue assigned successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Projects</h1>
        <div style={{ display: "flex", gap: 10 }}>
          {canManage && (
            <>
              <button className="btn btn-secondary" onClick={() => setShowAssign(true)} data-testid="assign-issue-btn">
                Assign Issue
              </button>
              <button className="btn btn-primary" onClick={() => setShowCreate(true)} data-testid="create-project-btn">
                + New Project
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 8 }}>
          <input
            className="form-control"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="project-search"
          />
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>
        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
        <span style={{ color: "#6b7280", fontSize: "0.85rem" }}>{total} total</span>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : (
            <table data-testid="project-list">
              <thead>
                <tr>
                  <th>Project ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Members</th>
                  <th>Status</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {state.projects.length === 0 ? (
                  <tr><td colSpan={7} className="empty">No projects found</td></tr>
                ) : (
                  state.projects.map((p) => (
                    <tr key={p._id}>
                      <td><code>{p.projectId}</code></td>
                      <td><strong>{p.title}</strong></td>
                      <td>{p.category || "—"}</td>
                      <td>{p.owner?.name || "—"}</td>
                      <td>{p.members?.length || 0}</td>
                      <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                      {canManage && (
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.projectId)}>
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            data-testid="pagination-prev"
          >
            ← Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            data-testid="pagination-next"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Create Project" onClose={() => setShowCreate(false)}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Issue Modal */}
      {showAssign && (
        <Modal title="Assign Issue to User" onClose={() => setShowAssign(false)}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleAssign}>
            <div className="form-group">
              <label className="form-label">Issue ID (e.g. ISS1001)</label>
              <input className="form-control" value={assignForm.issueId} onChange={(e) => setAssignForm({ ...assignForm, issueId: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">User ID (e.g. USR1011)</label>
              <input className="form-control" value={assignForm.userId} onChange={(e) => setAssignForm({ ...assignForm, userId: e.target.value })} required />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowAssign(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Assign</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
