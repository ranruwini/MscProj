import React from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { useAuth } from "../../auth/AuthProvider";

export default function PendingApprovalPage() {
  const { dbUser } = useAuth();
  const nav = useNavigate();

  const status = dbUser?.approvalStatus || "pending";
  const note = dbUser?.rejectionNote || "";

  return (
    <div className="max-w-xl">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Account review</h1>
            <p className="text-sm text-slate-600 mt-1">Your account is under admin review.</p>
          </div>
          <Badge tone={status === "pending" ? "amber" : status === "rejected" ? "rose" : "green"}>{status}</Badge>
        </div>

        {status === "rejected" ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <div className="font-medium">Admin note</div>
            <div className="mt-1">{note || "Please update your registration details and resubmit."}</div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            Approval is typically completed by an administrator. You will receive an email update.
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Button variant="secondary" onClick={() => nav("/dashboard")}>Try dashboard</Button>
          <Button onClick={() => nav("/")}>Go home</Button>
        </div>
      </Card>
    </div>
  );
}
