import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import { http } from "../../api/http";

export default function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [filterStatus, setFilterStatus] = useState("pending");
  const [filterRole, setFilterRole] = useState("all");
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    const q = new URLSearchParams({ status: filterStatus });
    if (filterRole !== "all") q.append("role", filterRole);
    const res = await http.get(`/admin/registrations?${q.toString()}`);
    setItems(res.data.items || []);
  };

  useEffect(() => {
    load().catch((e) => toast.error(e.friendlyMessage));
  }, [filterStatus, filterRole]);

  const counts = useMemo(() => {
    const c = { provider: 0, practitioner: 0, customer: 0 };
    items.forEach((x) => (c[x.user.role] = (c[x.user.role] || 0) + 1));
    return c;
  }, [items]);

  const act = async (kind) => {
    if (!selected) return;
    try {
      if (kind === "approve") {
        await http.post(`/admin/registrations/${selected.user._id}/approve`, { note });
      } else {
        await http.post(`/admin/registrations/${selected.user._id}/reject`, { note });
      }
      toast.success("Updated");
      setOpen(false);
      setSelected(null);
      setNote("");
      await load();
    } catch (e) {
      toast.error(e.friendlyMessage);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="text-slate-600 mt-1">Review registrations, approve providers/practitioners, and manage platform content.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-sm text-slate-500">Providers</div>
          <div className="text-2xl font-semibold">{counts.provider || 0}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">Practitioners</div>
          <div className="text-2xl font-semibold">{counts.practitioner || 0}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">Customers</div>
          <div className="text-2xl font-semibold">{counts.customer || 0}</div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
          <div className="flex items-center gap-2">
            <select className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
              <option value="all">All roles</option>
              <option value="provider">Provider</option>
              <option value="practitioner">Practitioner</option>
              <option value="customer">Customer</option>
            </select>
          </div>
          <Button variant="secondary" onClick={() => load().catch((e) => toast.error(e.friendlyMessage))}>Refresh</Button>
        </div>

        <div className="mt-5 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Status</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.user._id} className="border-t border-slate-100">
                  <td className="py-3 font-medium">{x.user.name}</td>
                  <td className="py-3 text-slate-600">{x.user.email}</td>
                  <td className="py-3"><Badge tone={x.user.role === "provider" ? "amber" : x.user.role === "practitioner" ? "green" : "slate"}>{x.user.role}</Badge></td>
                  <td className="py-3"><Badge tone={x.user.approvalStatus === "approved" ? "green" : x.user.approvalStatus === "rejected" ? "rose" : "amber"}>{x.user.approvalStatus}</Badge></td>
                  <td className="py-3 text-right">
                    <Button variant="secondary" size="sm" onClick={() => { setSelected(x); setOpen(true); }}>Review</Button>
                  </td>
                </tr>
              ))}
              {items.length === 0 ? (
                <tr><td className="py-8 text-slate-500" colSpan={5}>No registrations found.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => { setOpen(false); setSelected(null); setNote(""); }}
        title="Review Registration"
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-4 bg-slate-50">
                <div className="text-xs text-slate-500">User</div>
                <div className="text-sm font-semibold mt-1">{selected.user.name}</div>
                <div className="text-sm text-slate-600">{selected.user.email}</div>
                <div className="mt-2"><Badge tone="blue">{selected.user.role}</Badge></div>
              </Card>
              <Card className="p-4 bg-slate-50">
                <div className="text-xs text-slate-500">Submitted Profile (JSON)</div>
                <pre className="mt-2 text-xs overflow-auto max-h-44">{JSON.stringify(selected.profile, null, 2)}</pre>
              </Card>
            </div>

            <Input label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Approval note or rejection reason" />

            <div className="flex items-center justify-end gap-2">
              <Button variant="danger" onClick={() => act("reject")}>Reject</Button>
              <Button onClick={() => act("approve")}>Approve</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
