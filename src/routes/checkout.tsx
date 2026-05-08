import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, MapPin, CreditCard, Banknote, CheckCircle2 } from "lucide-react";
import { useShop } from "@/store/shop";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Mangoé" }] }),
  component: Checkout,
});

function Checkout() {
  const nav = useNavigate();
  const { cartTotal, clearCart, cartDetailed } = useShop();
  const [pay, setPay] = useState<"razorpay" | "cod">("razorpay");
  const [placing, setPlacing] = useState(false);
  const delivery = cartTotal < 999 ? 49 : 0;
  const total = cartTotal + delivery;

  const place = () => {
    setPlacing(true);
    setTimeout(() => {
      clearCart();
      toast.success("Order placed! 🥭");
      nav({ to: "/account" });
    }, 1200);
  };

  if (cartDetailed.length === 0) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-28">
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-[var(--glass)] px-4 py-4 backdrop-blur-xl">
        <button onClick={() => nav({ to: "/cart" })} className="grid h-9 w-9 place-items-center rounded-full bg-secondary"><ArrowLeft className="h-4 w-4" /></button>
        <h1 className="text-lg font-bold">Checkout</h1>
      </header>

      <section className="mx-4 mt-4 rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-card)]">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> Delivery address
        </div>
        <p className="text-sm font-semibold">Home · Aarav Sharma</p>
        <p className="text-xs text-muted-foreground">42 Pali Hill, Bandra West, Mumbai 400050</p>
        <button className="mt-2 text-xs font-semibold text-primary">Change address</button>
      </section>

      <section className="mx-4 mt-4 rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-card)]">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Payment method</p>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setPay("razorpay")}
            className={cn("flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
              pay === "razorpay" ? "border-primary bg-primary/5" : "border-border")}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-primary)] text-primary-foreground"><CreditCard className="h-4 w-4" /></span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Razorpay</p>
              <p className="text-[11px] text-muted-foreground">UPI · Cards · Netbanking · Wallets</p>
            </div>
            {pay === "razorpay" && <CheckCircle2 className="h-5 w-5 text-primary" />}
          </button>
          <button
            onClick={() => setPay("cod")}
            className={cn("flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
              pay === "cod" ? "border-primary bg-primary/5" : "border-border")}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-mango/20 text-mango-deep"><Banknote className="h-4 w-4" /></span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Cash on Delivery</p>
              <p className="text-[11px] text-muted-foreground">Pay when your mangoes arrive</p>
            </div>
            {pay === "cod" && <CheckCircle2 className="h-5 w-5 text-primary" />}
          </button>
        </div>
      </section>

      <section className="mx-4 mt-4 rounded-2xl border border-border/60 bg-card p-4 text-sm shadow-[var(--shadow-card)]">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Order summary</p>
        {cartDetailed.map(({ mango, qty }) => (
          <div key={mango.id} className="flex justify-between py-1 text-xs">
            <span className="text-muted-foreground">{mango.name} × {qty}</span>
            <span className="font-medium">₹{(mango.price * qty).toLocaleString()}</span>
          </div>
        ))}
        <div className="my-2 border-t border-border" />
        <div className="flex justify-between text-xs text-muted-foreground"><span>Delivery</span><span>{delivery === 0 ? "FREE" : `₹${delivery}`}</span></div>
        <div className="mt-2 flex justify-between text-base font-bold"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
      </section>

      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border/60 bg-[var(--glass)] p-3 backdrop-blur-xl">
        <button
          disabled={placing}
          onClick={place}
          className="flex w-full items-center justify-center rounded-full bg-[var(--gradient-primary)] py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] disabled:opacity-60"
        >
          {placing ? "Placing order…" : pay === "cod" ? `Place order · ₹${total.toLocaleString()}` : `Pay ₹${total.toLocaleString()}`}
        </button>
      </div>
    </div>
  );
}