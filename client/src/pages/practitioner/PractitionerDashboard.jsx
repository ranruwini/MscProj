import React, { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";

export default function PractitionerDashboard() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await http.get("/registrations/me");
      const role = res.data?.user?.role;
      if (role === "practitioner") {
        const p = await http.get("/registrations/me");
        setProfile(p.data.profile || null);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Practitioner Dashboard</h1>
        <p className="text-slate-600 mt-1">Manage your professional presence and visibility on Culinary Connect.</p>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Profile Status</div>
            <div className="text-xs text-slate-500">This is a minimal dashboard scaffold. Extend with practitioner services if your requirements include it.</div>
          </div>
          <Badge tone="green">Active</Badge>
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-sm font-semibold">Your Registration Details</div>
        <pre className="mt-3 text-xs bg-slate-50 rounded-xl p-3 overflow-auto">{JSON.stringify(profile, null, 2)}</pre>
      </Card>
    </div>
  );
}
