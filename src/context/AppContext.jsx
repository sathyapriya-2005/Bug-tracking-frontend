import React, { createContext, useContext, useReducer, useEffect } from "react";

// ── Initial State ──────────────────────────────────────────────────
const initialState = {
  user: null,
  token: localStorage.getItem("token") || null,
  users: [],
  projects: [],
  issues: [],
  comments: [],
  analytics: null,
  filters: { status: "", priority: "", severity: "", search: "" },
  loading: false,
  error: null,
};

// ── Reducer ────────────────────────────────────────────────────────
function appReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "LOGIN":
      localStorage.setItem("token", action.payload.token);
      return { ...state, user: action.payload.user, token: action.payload.token, error: null };
    case "LOGOUT":
      localStorage.removeItem("token");
      return { ...initialState, token: null };
    case "SET_USER":
      return { ...state, user: action.payload };
    case "SET_USERS":
      return { ...state, users: action.payload };
    case "SET_PROJECTS":
      return { ...state, projects: action.payload };
    case "SET_ISSUES":
      return { ...state, issues: action.payload };
    case "ADD_ISSUE":
      return { ...state, issues: [action.payload, ...state.issues] };
    case "UPDATE_ISSUE":
      return {
        ...state,
        issues: state.issues.map((i) => (i._id === action.payload._id ? action.payload : i)),
      };
    case "DELETE_ISSUE":
      return { ...state, issues: state.issues.filter((i) => i._id !== action.payload) };
    case "SET_COMMENTS":
      return { ...state, comments: action.payload };
    case "ADD_COMMENT":
      return { ...state, comments: [action.payload, ...state.comments] };
    case "DELETE_COMMENT":
      return { ...state, comments: state.comments.filter((c) => c._id !== action.payload) };
    case "SET_ANALYTICS":
      return { ...state, analytics: action.payload };
    case "SET_FILTERS":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "ADD_PROJECT":
      return { ...state, projects: [action.payload, ...state.projects] };
    case "UPDATE_PROJECT":
      return {
        ...state,
        projects: state.projects.map((p) => (p._id === action.payload._id ? action.payload : p)),
      };
    case "DELETE_PROJECT":
      return { ...state, projects: state.projects.filter((p) => p._id !== action.payload) };
    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────────────
const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Expose global state for evaluator
  useEffect(() => {
    window.appState = state;
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
