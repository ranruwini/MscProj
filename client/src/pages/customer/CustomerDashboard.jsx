import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { http } from "../../api/http";

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [b, o] = await Promise.all([
          http.get("/bookings/customer/mine"),
          http.get("/orders/customer/mine")
        ]);
        setBookings(b.data.items || []);
        setOrders(o.data.items || []);
      } catch (e) {
        toast.error(e.friendlyMessage || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Customer Dashboard</h1>
          <p className="text-slate-600 text-sm">Manage your bookings, orders, and reviews.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" as={Link} to="/packages">Browse Packages</Button>
          <Button as={Link} to="/products">Shop Products</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Bookings</h2>
            <Badge tone="blue">{bookings.length}</Badge>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : bookings.length ? (
            <div className="space-y-3">
              {bookings.slice(0, 6).map((b) => (
                <div key={b._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <div>
                    <div className="text-sm font-medium">{b.date} • {b.slotLabel}</div>
                    <div className="text-xs text-slate-500">Guests: {b.guests}</div>
                  </div>
                  <Badge tone={b.paymentStatus === "paid" ? "green" : b.paymentStatus === "failed" ? "rose" : "amber"}>{b.paymentStatus}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No bookings yet.</p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <Badge tone="blue">{orders.length}</Badge>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : orders.length ? (
            <div className="space-y-3">
              {orders.slice(0, 6).map((o) => (
                <div key={o._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <div>
                    <div className="text-sm font-medium">Items: {o.items?.length || 0}</div>
                    <div className="text-xs text-slate-500">Subtotal: €{(o.subtotalCents/100).toFixed(2)}</div>
                  </div>
                  <Badge tone={o.status === "paid" ? "green" : o.status === "failed" ? "rose" : "amber"}>{o.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No orders yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
