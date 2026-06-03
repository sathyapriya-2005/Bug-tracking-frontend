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

export default function CommentsPage() {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [issueIdFilter, setIssueIdFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ issueId: "", message: "" });
  const [error, setError] = useState("");
  const limit = 10;

  const fetchComments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.append("search", search);
      if (issueIdFilter) params.append("issueId", issueIdFilter);
      const res = await api.get(`/api/comments?${params}`);
      dispatch({ type: "SET_COMMENTS", payload: res.data.data || [] });
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComments(); }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchComments();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/api/comments", form);
      dispatch({ type: "ADD_COMMENT", payload: res.data.data });
      setShowCreate(false);
      setForm({ issueId: "", message: "" });
      fetchComments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment");
    }
  };

  const handleDelete = async (commentId) => {
    if (!confirm("Delete this comment?")) return;
    try {
      await api.delete(`/api/comments/${commentId}`);
      dispatch({ type: "DELETE_COMMENT", payload: commentId });
      fetchComments();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Comments</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)} data-testid="add-comment-btn">
          + Add Comment
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 8 }}>
          <input
            className="form-control"
            placeholder="Search comments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            className="form-control"
            placeholder="Filter by Issue ID (e.g. ISS1001)"
            value={issueIdFilter}
            onChange={(e) => setIssueIdFilter(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>
        <span style={{ color: "#6b7280", fontSize: "0.85rem" }}>{total} total</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : (
            <table data-testid="comment-table">
              <thead>
                <tr>
                  <th>Comment ID</th>
                  <th>Issue</th>
                  <th>User</th>
                  <th>Message</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.comments.length === 0 ? (
                  <tr><td colSpan={6} className="empty">No comments found</td></tr>
                ) : (
                  state.comments.map((c) => (
                    <tr key={c._id} data-testid="comment-row">
                      <td><code>{c.commentId}</code></td>
                      <td>
                        {c.issue?.issueId
                          ? <><strong>{c.issue.issueId}</strong> — {c.issue.title}</>
                          : "—"}
                      </td>
                      <td>{c.user?.name || "—"}</td>
                      <td style={{ maxWidth: 300 }}>{c.message}</td>
                      <td style={{ whiteSpace: "nowrap", fontSize: "0.8rem", color: "#6b7280" }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.commentId)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next →
          </button>
        </div>
      </div>

      {/* Add Comment Modal */}
      {showCreate && (
        <Modal title="Add Comment" onClose={() => setShowCreate(false)}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Issue ID * (e.g. ISS1001)</label>
              <input className="form-control" value={form.issueId} onChange={(e) => setForm({ ...form, issueId: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea className="form-control" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Comment</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
