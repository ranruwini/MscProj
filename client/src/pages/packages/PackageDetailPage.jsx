import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import { http } from "../../api/http";
import { useAuth } from "../../auth/AuthProvider";

import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

function Checkout({ clientSecret, onDone }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-4">
      <PaymentElement />
      <Button
        className="w-full"
        onClick={async () => {
          if (!stripe || !elements) return;
          setBusy(true);
          const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: { return_url: window.location.href },
            redirect: "if_required"
          });
          setBusy(false);
          if (error) return toast.error(error.message || "Payment failed");
          toast.success("Payment successful");
          onDone?.();
        }}
        disabled={!stripe || busy}
      >
        {busy ? "Processing..." : "Confirm payment"}
      </Button>
    </div>
  );
}

export default function PackageDetailPage() {
  const { id } = useParams();
  const { dbUser } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [guests, setGuests] = useState(1);
  const [payOpen, setPayOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await http.get(`/packages/${id}`);
        setItem(res.data.item);
      } catch (e) {
        toast.error(e.friendlyMessage);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const price = useMemo(() => {
    if (!item) return "";
    return new Intl.NumberFormat(undefined, { style: "currency", currency: (item.currency || "eur").toUpperCase() }).format(item.priceCents / 100);
  }, [item]);

  if (loading) return <div className="text-slate-600">Loading...</div>;
  if (!item) return <div className="text-slate-600">Package not found.</div>;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <Card className="overflow-hidden">
          <div className="h-56 bg-slate-900/10" />
          <div className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">{item.title}</h1>
                <p className="text-slate-600 mt-1">{item.city}{item.country ? `, ${item.country}` : ""}</p>
              </div>
              <div className="text-right">
                <div className="text-xl font-semibold">{price}</div>
                <div className="text-xs text-slate-500">per booking</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-700 leading-relaxed">{item.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(item.cuisineTags || []).map((t) => <Badge key={t} tone="amber">{t}</Badge>)}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="p-5">
          <div className="text-sm font-semibold">Book this experience</div>
          <div className="mt-4 space-y-3">
            <Input type="date" label="Date" value={date} onChange={(e) => setDate(e.target.value)} />

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Time slot</span>
              <select
                className="mt-1 w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              >
                <option value="">Select</option>
                {(item.slots || []).map((s) => (
                  <option key={s.label} value={s.label}>
                    {s.label} ({s.start}–{s.end})
                  </option>
                ))}
              </select>
            </label>

            <Input
              type="number"
              min={1}
              label="Guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value || 1))}
            />

            <Button
              className="w-full"
              onClick={async () => {
                if (!dbUser) return toast.error("Please sign in as a Customer to book.");
                if (dbUser.role !== "customer") return toast.error("Only Customers can book packages.");
                if (!date || !slot) return toast.error("Please select date and time slot.");

                try {
                  const res = await http.post("/payments/package-intent", {
                    packageId: item._id,
                    date,
                    slotLabel: slot,
                    guests
                  });
                  setClientSecret(res.data.clientSecret);
                  setPayOpen(true);
                } catch (e) {
                  toast.error(e.friendlyMessage);
                }
              }}
            >
              Pay & Book
            </Button>

            <p className="text-xs text-slate-500">Payments are processed securely by Stripe.</p>
          </div>
        </Card>
      </div>

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Complete payment">
        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <Checkout clientSecret={clientSecret} onDone={() => setPayOpen(false)} />
          </Elements>
        ) : (
          <div className="text-sm text-slate-600">Preparing checkout...</div>
        )}
      </Modal>
    </div>
  );
}

