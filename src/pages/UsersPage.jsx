import React, { useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import api from "../api/axios.js";

export default function UsersPage() {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/users")
      .then((res) => {
        dispatch({ type: "SET_USERS", payload: res.data.data || [] });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <span style={{ color: "#6b7280" }}>{state.users.length} total</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {state.users.length === 0 ? (
                <tr><td colSpan={6} className="empty">No users found</td></tr>
              ) : (
                state.users.map((u) => (
                  <tr key={u._id}>
                    <td><code>{u.userId}</code></td>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td>{u.department || "—"}</td>
                    <td><span className={`badge badge-${u.status}`}>{u.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
