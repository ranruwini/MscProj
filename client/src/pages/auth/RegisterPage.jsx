import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const roles = [
  {
    key: "customer",
    title: "Customer",
    desc: "Browse food packages, book culinary experiences, and buy traditional products.",
    cta: "Continue as Customer"
  },
  {
    key: "provider",
    title: "Service Provider",
    desc: "Create and manage food packages and products, receive bookings, and build your brand.",
    cta: "Continue as Provider"
  },
  {
    key: "practitioner",
    title: "Culinary Practitioner",
    desc: "Showcase expertise, join events, and collaborate with providers and customers.",
    cta: "Continue as Practitioner"
  }
];

export default function RegisterPage() {
  const nav = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Create your Culinary Connect account</h1>
        <p className="text-slate-600 mt-1">Choose a role. Each role has its own login and dashboard.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {roles.map((r, idx) => (
          <motion.div key={r.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}>
            <Card className="p-5 h-full">
              <div className="flex flex-col h-full">
                <div>
                  <div className="text-lg font-semibold">{r.title}</div>
                  <p className="text-sm text-slate-600 mt-1">{r.desc}</p>
                </div>
                <div className="mt-5">
                  <Button className="w-full" onClick={() => nav(`/login/${r.key}`)}>
                    {r.cta}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="p-5">
        <div className="text-sm text-slate-700">
          <div className="font-semibold">Admin access</div>
          <p className="text-slate-600 mt-1">Admins are promoted by the system (MongoDB) after signup. See server script <code className="px-1 py-0.5 rounded bg-slate-100">makeAdmin.js</code>.</p>
        </div>
      </Card>
    </div>
  );
}
