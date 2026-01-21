import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export default function ProtectedRoute({ allowRoles, children }) {
  const { fbUser, dbUser, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="w-full max-w-sm rounded-2xl bg-white shadow-soft p-6">
          <div className="h-3 w-24 rounded-full bg-slate-200 mb-3" />
          <div className="h-3 w-full rounded-full bg-slate-200 mb-2" />
          <div className="h-3 w-5/6 rounded-full bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!fbUser) {
    return <Navigate to="/" replace state={{ from: loc.pathname }} />;
  }

  if (!dbUser) {
    return <Navigate to="/register" replace />;
  }

  if (allowRoles && !allowRoles.includes(dbUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Provider/Practitioner must be approved
  if ((dbUser.role === "provider" || dbUser.role === "practitioner") && dbUser.approvalStatus !== "approved") {
    return <Navigate to="/pending-approval" replace />;
  }

  return children;
}
