import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";

export default function EventsPage() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get("/events");
        setItems(res.data.items || []);
      } catch (e) {
        toast.error(e.friendlyMessage);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((e) =>
      [e.title, e.description, e.city, e.country].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [items, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Food Festival Calendar</h1>
          <p className="text-slate-600 mt-1">Explore upcoming culinary events and cultural festivals.</p>
        </div>
        <div className="w-full md:w-96">
          <Input label="Search" placeholder="e.g., Galway, street food, summer" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((e) => (
          <Card key={e._id} className="overflow-hidden">
            <div className="h-36 bg-slate-200">
              {e.coverImage ? <img alt="" src={e.coverImage} className="h-full w-full object-cover" /> : null}
            </div>
            <div className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-semibold leading-snug">{e.title}</div>
                <Badge tone="blue">{dayjs(e.startDate).format("MMM D")}</Badge>
              </div>
              <div className="text-xs text-slate-500">
                {dayjs(e.startDate).format("MMM D, YYYY")} — {dayjs(e.endDate).format("MMM D, YYYY")}
              </div>
              <div className="text-xs text-slate-600">{[e.city, e.country].filter(Boolean).join(", ")}</div>
              <p className="text-sm text-slate-600 line-clamp-3">{e.description}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
