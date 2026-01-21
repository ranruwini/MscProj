import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";

export default function DashboardRouter() {
  const { dbUser } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!dbUser) return;
    if (dbUser.role === "customer") nav("/dashboard/customer", { replace: true });
    else if (dbUser.role === "provider") nav("/dashboard/provider", { replace: true });
    else if (dbUser.role === "practitioner") nav("/dashboard/practitioner", { replace: true });
    else if (dbUser.role === "admin") nav("/dashboard/admin", { replace: true });
  }, [dbUser, nav]);

  return null;
}
