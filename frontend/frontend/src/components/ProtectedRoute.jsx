import React from "react";
import { Navigate } from "react-router-dom";
import { getSession } from "../utils/auth.js";

const ProtectedRoute = ({ children }) => {
  if (!getSession()) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
