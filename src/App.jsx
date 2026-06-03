import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext.jsx";
import api from "./api/axios.js";

import Layout from "./components/Layout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import UsersPage from "./pages/UsersPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import IssuesPage from "./pages/IssuesPage.jsx";
import CommentsPage from "./pages/CommentsPage.jsx";

function ProtectedRoute({ children }) {
  const { state } = useApp();
  if (!state.token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { state, dispatch } = useApp();

  // Restore user from token on mount
  useEffect(() => {
    if (state.token && !state.user) {
      api.get("/api/auth/me")
        .then((res) => dispatch({ type: "SET_USER", payload: res.data.data }))
        .catch(() => dispatch({ type: "LOGOUT" }));
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="issues" element={<IssuesPage />} />
          <Route path="comments" element={<CommentsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
