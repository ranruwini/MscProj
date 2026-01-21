import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import Button from "./ui/Button";
import Badge from "./ui/Badge";

export default function AppShell({ children }) {
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  const roleLabel = dbUser?.role || "guest";
  const status = dbUser?.approvalStatus || "";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-slate-900" />
            <div>
              <div className="text-sm font-semibold">Culinary Connect</div>
              <div className="text-xs text-slate-500">Discover • Book • Buy</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {dbUser ? (
              <>
                <Badge tone={roleLabel === "admin" ? "blue" : roleLabel === "provider" ? "amber" : roleLabel === "practitioner" ? "green" : "slate"}>
                  {roleLabel}
                </Badge>
                {status && status !== "approved" ? <Badge tone="rose">{status}</Badge> : null}
                <Button
                  variant="secondary"
                  onClick={() => navigate("/dashboard")}
                >
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await logout();
                    navigate("/");
                  }}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={() => navigate("/register")}>Register</Button>
                <Button onClick={() => navigate("/login/customer")}>Sign in</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
          © {new Date().getFullYear()} Culinary Connect
        </div>
      </footer>
    </div>
  );
}
