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
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

export default function ProductDetailPage() {
  const { id } = useParams();
  const { dbUser } = useAuth();
  const [item, setItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [clientSecret, setClientSecret] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get(`/products/${id}`);
        setItem(res.data.item);
      } catch (e) {
        toast.error(e.friendlyMessage);
      }
    })();
  }, [id]);

  const canBuy = dbUser?.role === "customer";

  async function startCheckout() {
    if (!canBuy) return toast.error("Please sign in as a customer to buy.");
    try {
      const res = await http.post("/payments/order-intent", {
        providerUid: item.providerUid,
        items: [{ productId: item._id, quantity: Number(qty) }]
      });
      setClientSecret(res.data.clientSecret);
      setOpen(true);
    } catch (e) {
      toast.error(e.friendlyMessage);
    }
  }

  if (!item) return null;

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="overflow-hidden">
        <div className="h-72 bg-slate-100">
          {item.images?.[0] ? (
            <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
          ) : null}
        </div>
      </Card>

      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">{item.title}</h1>
          <p className="text-slate-600 mt-1">{item.description}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {item.category ? <Badge tone="blue">{item.category}</Badge> : null}
          {(item.tags || []).slice(0, 6).map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </div>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Price</div>
            <div className="text-lg font-semibold">€{(item.basePriceCents / 100).toFixed(2)}</div>
          </div>
          <Input
            label="Quantity"
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
          <Button className="w-full" onClick={startCheckout}>
            Pay & Place Order
          </Button>
          {!canBuy ? <p className="text-xs text-slate-500">You need a customer account to purchase.</p> : null}
        </Card>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Secure Checkout">
        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <Checkout onDone={() => setOpen(false)} />
          </Elements>
        ) : null}
      </Modal>
    </div>
  );
}

function Checkout({ onDone }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url: window.location.href } });
    if (error) toast.error(error.message || "Payment failed");
    else toast.success("Payment processing");
    setBusy(false);
    onDone?.();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PaymentElement />
      <Button type="submit" className="w-full" disabled={busy || !stripe}>
        {busy ? "Processing..." : "Confirm Payment"}
      </Button>
      <p className="text-xs text-slate-500">
        After payment, your order will appear in your dashboard.
      </p>
    </form>
  );
}
