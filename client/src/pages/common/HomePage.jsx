import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function HomePage() {
  const nav = useNavigate();

  return (
    <div className="space-y-10">
      <section className="grid lg:grid-cols-2 gap-8 items-center">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Explore authentic culinary experiences, book in seconds, and shop local favourites.
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-xl">
            Culinary Connect brings together customers, providers, and culinary practitioners on one modern platform — responsive, fast, and secure.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => nav("/packages")}>Browse Packages</Button>
            <Button variant="secondary" onClick={() => nav("/products")}>Shop Products</Button>
            <Button variant="ghost" onClick={() => nav("/events")}>Festival Calendar</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Firebase Auth</span>
            <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-blue-500" /> MongoDB Atlas</span>
            <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-slate-900" /> Stripe Payments</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}>
          <Card className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { title: "Book a Package", desc: "Real-time availability and secure checkout.", to: "/packages" },
                { title: "Buy Products", desc: "Traditional food products and quick orders.", to: "/products" },
                { title: "Festival Calendar", desc: "Discover events with clean calendar views.", to: "/events" },
                { title: "Join as Provider", desc: "Register, get approved, and start selling.", to: "/register" }
              ].map((c) => (
                <Link key={c.title} to={c.to} className="group rounded-2xl border border-slate-100 bg-slate-50 p-4 hover:bg-white hover:shadow-soft transition">
                  <div className="text-sm font-semibold text-slate-900 group-hover:underline">{c.title}</div>
                  <div className="mt-1 text-xs text-slate-600">{c.desc}</div>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {["Responsive Tailwind UI", "Role-based Dashboards", "Secure Payments"].map((t) => (
          <Card key={t} className="p-5">
            <div className="text-sm font-semibold">{t}</div>
            <p className="mt-2 text-sm text-slate-600">
              Designed with modern UI patterns: clean spacing, soft cards, strong typography, and mobile-first layouts.
            </p>
          </Card>
        ))}
      </section>
    </div>
  );
}
