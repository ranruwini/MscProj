import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";

export default function ProviderDashboard() {
  const [packages, setPackages] = useState([]);
  const [products, setProducts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openPkg, setOpenPkg] = useState(false);
  const [openProd, setOpenProd] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [p1, p2, b, o] = await Promise.all([
        http.get("/packages/provider/mine"),
        http.get("/products/provider/mine"),
        http.get("/bookings/provider/mine"),
        http.get("/orders/provider/mine")
      ]);
      setPackages(p1.data.items || []);
      setProducts(p2.data.items || []);
      setBookings(b.data.items || []);
      setOrders(o.data.items || []);
    } catch (e) {
      toast.error(e.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Provider Dashboard</h1>
          <p className="text-slate-600 mt-1">Manage your packages, products, bookings and orders.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setOpenPkg(true)}>New Package</Button>
          <Button onClick={() => setOpenProd(true)}>New Product</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">My Packages</h2>
            <Badge>{packages.length}</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="text-sm text-slate-500">Loading…</div>
            ) : packages.length === 0 ? (
              <div className="text-sm text-slate-500">No packages yet.</div>
            ) : (
              packages.map((p) => (
                <div key={p._id} className="flex items-start justify-between gap-3 border border-slate-100 rounded-xl p-3">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-slate-500">{p.city || ""} • €{(p.priceCents / 100).toFixed(2)}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      if (!confirm("Delete this package?")) return;
                      try {
                        await http.delete(`/packages/${p._id}`);
                        toast.success("Deleted");
                        load();
                      } catch (e) {
                        toast.error(e.friendlyMessage);
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">My Products</h2>
            <Badge>{products.length}</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="text-sm text-slate-500">Loading…</div>
            ) : products.length === 0 ? (
              <div className="text-sm text-slate-500">No products yet.</div>
            ) : (
              products.map((p) => (
                <div key={p._id} className="flex items-start justify-between gap-3 border border-slate-100 rounded-xl p-3">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-slate-500">{p.category || ""} • €{(p.basePriceCents / 100).toFixed(2)}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      if (!confirm("Delete this product?")) return;
                      try {
                        await http.delete(`/products/${p._id}`);
                        toast.success("Deleted");
                        load();
                      } catch (e) {
                        toast.error(e.friendlyMessage);
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Bookings</h2>
            <Badge>{bookings.length}</Badge>
          </div>
          <div className="mt-4 space-y-2">
            {bookings.slice(0, 8).map((b) => (
              <div key={b._id} className="flex items-center justify-between border border-slate-100 rounded-xl p-3">
                <div className="text-sm">
                  <div className="font-medium">{b.date} • {b.slotLabel}</div>
                  <div className="text-xs text-slate-500">Guests: {b.guests} • {b.paymentStatus}</div>
                </div>
                <Badge tone={b.paymentStatus === "paid" ? "green" : b.paymentStatus === "failed" ? "rose" : "amber"}>{b.paymentStatus}</Badge>
              </div>
            ))}
            {bookings.length === 0 && !loading ? <div className="text-sm text-slate-500">No bookings yet.</div> : null}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Orders</h2>
            <Badge>{orders.length}</Badge>
          </div>
          <div className="mt-4 space-y-2">
            {orders.slice(0, 8).map((o) => (
              <div key={o._id} className="flex items-center justify-between border border-slate-100 rounded-xl p-3">
                <div className="text-sm">
                  <div className="font-medium">€{(o.subtotalCents / 100).toFixed(2)}</div>
                  <div className="text-xs text-slate-500">Items: {o.items?.length || 0} • {o.status}</div>
                </div>
                <Badge tone={o.status === "paid" ? "green" : o.status === "failed" ? "rose" : "amber"}>{o.status}</Badge>
              </div>
            ))}
            {orders.length === 0 && !loading ? <div className="text-sm text-slate-500">No orders yet.</div> : null}
          </div>
        </Card>
      </div>

      <CreatePackageModal open={openPkg} onClose={() => setOpenPkg(false)} onCreated={load} />
      <CreateProductModal open={openProd} onClose={() => setOpenProd(false)} onCreated={load} />
    </div>
  );
}

function CreatePackageModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", price: "", city: "" });
  return (
    <Modal open={open} onClose={onClose} title="Create a new package">
      <div className="grid gap-4">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <Input label="Price (EUR)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            onClick={async () => {
              try {
                await http.post("/packages", {
                  title: form.title,
                  description: "",
                  images: [],
                  priceCents: Math.round(Number(form.price || 0) * 100),
                  city: form.city,
                  country: "",
                  durationMins: 120,
                  maxGuests: 10,
                  cuisineTags: [],
                  availableDays: [0,1,2,3,4,5,6],
                  slots: [{ label: "Evening", start: "18:00", end: "20:00" }],
                  active: true
                });
                toast.success("Created");
                onClose();
                onCreated();
              } catch (e) {
                toast.error(e.friendlyMessage);
              }
            }}
          >
            Create
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CreateProductModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", price: "", category: "" });
  return (
    <Modal open={open} onClose={onClose} title="Create a new product">
      <div className="grid gap-4">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input label="Price (EUR)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            onClick={async () => {
              try {
                await http.post("/products", {
                  title: form.title,
                  description: "",
                  images: [],
                  basePriceCents: Math.round(Number(form.price || 0) * 100),
                  currency: "eur",
                  category: form.category,
                  tags: [],
                  variants: [],
                  active: true
                });
                toast.success("Created");
                onClose();
                onCreated();
              } catch (e) {
                toast.error(e.friendlyMessage);
              }
            }}
          >
            Create
          </Button>
        </div>
      </div>
    </Modal>
  );
}
