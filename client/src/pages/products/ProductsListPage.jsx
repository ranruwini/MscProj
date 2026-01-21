import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";

export default function ProductsListPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get("/products");
        setItems(res.data.items || []);
      } catch (e) {
        toast.error(e.friendlyMessage);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => (i.title || "").toLowerCase().includes(s) || (i.tags || []).some((t) => t.toLowerCase().includes(s)));
  }, [items, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Traditional Products</h1>
          <p className="text-slate-600 mt-1">Order authentic items from approved providers.</p>
        </div>
        <div className="w-full sm:w-80">
          <Input label="Search" placeholder="e.g., kithul treacle" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <Link key={p._id} to={`/products/${p._id}`}>
            <Card className="overflow-hidden hover:shadow-soft transition">
              <div className="aspect-[16/9] bg-slate-100">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{p.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{p.category || "Product"}</div>
                  </div>
                  <Badge tone="blue">€{(p.basePriceCents / 100).toFixed(2)}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(p.tags || []).slice(0, 3).map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
