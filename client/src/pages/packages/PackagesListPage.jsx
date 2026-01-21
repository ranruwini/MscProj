import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";

export default function PackagesListPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get("/packages");
        setItems(res.data.items || []);
      } catch (e) {
        toast.error(e.friendlyMessage);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => (i.title || "").toLowerCase().includes(s) || (i.city || "").toLowerCase().includes(s));
  }, [items, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Food Packages</h1>
          <p className="text-slate-600 mt-1">Book culinary experiences curated by verified providers.</p>
        </div>
        <div className="w-full sm:w-80">
          <Input label="Search" placeholder="e.g., Kandy, street food, cooking class" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((p) => (
          <Link key={p._id} to={`/packages/${p._id}`}>
            <Card className="overflow-hidden hover:shadow-soft transition">
              <div className="h-40 bg-slate-200" style={{ backgroundImage: p.images?.[0] ? `url(${p.images[0]})` : undefined, backgroundSize: "cover", backgroundPosition: "center" }} />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold line-clamp-1">{p.title}</div>
                  <Badge tone="amber">€{(p.priceCents / 100).toFixed(2)}</Badge>
                </div>
                <div className="text-sm text-slate-600 line-clamp-2">{p.description}</div>
                <div className="text-xs text-slate-500">{[p.city, p.country].filter(Boolean).join(", ")}</div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {!filtered.length ? (
        <Card className="p-6">
          <div className="text-sm text-slate-600">No packages match your search.</div>
        </Card>
      ) : null}
    </div>
  );
}
