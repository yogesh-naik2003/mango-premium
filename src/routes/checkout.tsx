import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useShop } from "@/store/shop";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getCurrentUser } from "@/lib/auth";

type RazorpayOrder = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
};

type RazorpayPaymentResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes: Record<string, string>;
  theme: {
    color: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout â€” MangoÃ©" }] }),
  component: Checkout,
});

let razorpayScriptPromise: Promise<void> | undefined;

function loadRazorpayScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Checkout is unavailable"));
  if (window.Razorpay) return Promise.resolve();

  razorpayScriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout"));
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

function Checkout() {
  const nav = useNavigate();
  const { cartTotal, clearCart, cartDetailed } = useShop();
  const [pay, setPay] = useState<"razorpay" | "cod">("razorpay");
  const [placing, setPlacing] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [address, setAddress] = useState({
    name: "Aarav Sharma",
    line: "42 Pali Hill, Bandra West, Mumbai 400050",
  });
  const [draftAddress, setDraftAddress] = useState(address);
  const delivery = cartTotal < 999 ? 49 : 0;
  const total = cartTotal + delivery;

  const finishOrder = (message: string) => {
    clearCart();
    toast.success(message);
    nav({ to: "/account" });
  };

  const createRazorpayOrder = async (): Promise<RazorpayOrder> => {
    const response = await fetch("/api/razorpay/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        amount: total * 100,
        receipt: `mango-${Date.now()}`,
        notes: {
          customer: address.name,
          itemCount: String(cartDetailed.reduce((sum, item) => sum + item.qty, 0)),
        },
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | (Partial<RazorpayOrder> & { error?: string })
      | null;

    if (!response.ok || !data?.keyId || !data.orderId || !data.amount || !data.currency) {
      throw new Error(data?.error ?? "Unable to start Razorpay payment");
    }

    return {
      keyId: data.keyId,
      orderId: data.orderId,
      amount: data.amount,
      currency: data.currency,
    };
  };

  const startRazorpayPayment = async () => {
    const user = getCurrentUser();
    if (!user) return;

    await loadRazorpayScript();
    const order = await createRazorpayOrder();
    if (!window.Razorpay) {
      throw new Error("Razorpay Checkout did not initialize");
    }

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "MangoÃ©",
      description: "Premium mango order",
      order_id: order.orderId,
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone,
      },
      notes: {
        deliveryName: address.name,
        deliveryAddress: address.line,
      },
      theme: {
        color: "#0f766e",
      },
      handler: () => {
        setPlacing(false);
        finishOrder("Payment successful. Order placed!");
      },
      modal: {
        ondismiss: () => setPlacing(false),
      },
    });

    checkout.open();
  };

  const place = async () => {
    if (placing) return;
    if (!getCurrentUser()) {
      toast.error("Login or register before placing your order.");
      nav({ to: "/login" });
      return;
    }

    setPlacing(true);

    if (pay === "cod") {
      setTimeout(() => {
        finishOrder("Order placed!");
      }, 1200);
      return;
    }

    try {
      await startRazorpayPayment();
    } catch (error) {
      setPlacing(false);
      toast.error(error instanceof Error ? error.message : "Unable to start Razorpay payment");
    }
  };

  const saveAddress = () => {
    if (!draftAddress.name.trim() || !draftAddress.line.trim()) {
      toast.error("Add a name and full delivery address");
      return;
    }
    setAddress({
      name: draftAddress.name.trim(),
      line: draftAddress.line.trim(),
    });
    setEditingAddress(false);
    toast.success("Delivery address updated");
  };

  if (cartDetailed.length === 0) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="text-sm text-muted-foreground">Your cart is empty.</p>
          <Link
            to="/categories"
            className="mt-3 inline-flex rounded-full bg-[var(--gradient-primary)] px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            Browse mangoes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[linear-gradient(180deg,#fff7df_0%,#f7fbef_48%,#e6f6ee_100%)] pb-40 text-[#12372f]">
      <header className="sticky top-0 z-30 border-b border-[#f1c766]/70 bg-[#fffaf0]/95 px-4 pt-4 pb-3 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-3">
        <button
          onClick={() => nav({ to: "/cart" })}
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#12372f] shadow-sm ring-1 ring-[#f1c766]/70 transition-transform active:scale-95"
            aria-label="Back to cart"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#c2410c]">
              Secure checkout
            </p>
            <h1 className="text-xl font-extrabold">Complete your order</h1>
          </div>
        </div>
      </header>

      <section className="mx-4 mt-4 rounded-3xl bg-[#12372f] p-4 text-[#fff7df] shadow-lg shadow-[#12372f]/15">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#fbbf24]">Payable now</p>
            <p className="mt-1 text-3xl font-black">₹{total.toLocaleString()}</p>
          </div>
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#fbbf24] text-[#12372f] shadow-inner">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold text-[#fef3c7]">
          <span className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-[#fbbf24]" />
            Test payment
          </span>
          <span className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
            <Truck className="h-4 w-4 text-[#fbbf24]" />
            {delivery === 0 ? "Free delivery" : `Delivery ₹${delivery}`}
          </span>
        </div>
      </section>

      <section className="mx-4 mt-4 rounded-3xl border border-[#f1c766]/80 bg-white/90 p-4 shadow-sm shadow-[#12372f]/5">
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#c2410c]">
          <MapPin className="h-3.5 w-3.5" /> Delivery address
        </div>
        {editingAddress ? (
          <div className="space-y-2">
            <input
              value={draftAddress.name}
              onChange={(e) => setDraftAddress((a) => ({ ...a, name: e.target.value }))}
              className="w-full rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#0f766e]"
              placeholder="Recipient name"
            />
            <textarea
              value={draftAddress.line}
              onChange={(e) => setDraftAddress((a) => ({ ...a, line: e.target.value }))}
              className="min-h-20 w-full rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#0f766e]"
              placeholder="Full delivery address"
            />
            <div className="flex gap-2">
              <button
                onClick={saveAddress}
                className="rounded-full bg-[#12372f] px-4 py-2 text-xs font-bold text-[#fff7df]"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setDraftAddress(address);
                  setEditingAddress(false);
                }}
                className="rounded-full border border-[#f1c766] bg-white px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-extrabold">Home Â· {address.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#6b5a32]">{address.line}</p>
            <button
              onClick={() => setEditingAddress(true)}
              className="mt-3 text-xs font-extrabold text-[#0f766e]"
            >
              Change address
            </button>
          </>
        )}
      </section>

      <section className="mx-4 mt-4 rounded-3xl border border-[#f1c766]/80 bg-white/90 p-4 shadow-sm shadow-[#12372f]/5">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-[#c2410c]">
          Payment method
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setPay("razorpay")}
            className={cn(
              "flex items-center gap-3 rounded-3xl border p-3 text-left transition-all active:scale-[0.99]",
              pay === "razorpay"
                ? "border-[#0f766e] bg-[#e8f7ee] shadow-md shadow-[#0f766e]/10"
                : "border-[#f1c766]/80 bg-[#fffaf0]",
            )}
          >
            <span
              className={cn(
                "grid h-11 w-11 place-items-center rounded-2xl",
                pay === "razorpay" ? "bg-[#12372f] text-[#fbbf24]" : "bg-white text-[#0f766e]",
              )}
            >
              <CreditCard className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-extrabold">Razorpay</p>
              <p className="text-[11px] font-medium text-[#6b5a32]">
                UPI Â· Cards Â· Netbanking Â· Wallets
              </p>
            </div>
            {pay === "razorpay" && <CheckCircle2 className="h-5 w-5 text-[#0f766e]" />}
          </button>
          <button
            onClick={() => setPay("cod")}
            className={cn(
              "flex items-center gap-3 rounded-3xl border p-3 text-left transition-all active:scale-[0.99]",
              pay === "cod"
                ? "border-[#0f766e] bg-[#e8f7ee] shadow-md shadow-[#0f766e]/10"
                : "border-[#f1c766]/80 bg-[#fffaf0]",
            )}
          >
            <span
              className={cn(
                "grid h-11 w-11 place-items-center rounded-2xl",
                pay === "cod" ? "bg-[#12372f] text-[#fbbf24]" : "bg-white text-[#c2410c]",
              )}
            >
              <Banknote className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-extrabold">Cash on Delivery</p>
              <p className="text-[11px] font-medium text-[#6b5a32]">Pay when your mangoes arrive</p>
            </div>
            {pay === "cod" && <CheckCircle2 className="h-5 w-5 text-[#0f766e]" />}
          </button>
        </div>
      </section>

      <section className="mx-4 mt-4 rounded-3xl border border-[#f1c766]/80 bg-white/90 p-4 text-sm shadow-sm shadow-[#12372f]/5">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-[#c2410c]">
          Order summary
        </p>
        {cartDetailed.map(({ mango, qty }) => (
          <div key={mango.id} className="flex justify-between py-1 text-xs">
            <span className="font-medium text-[#6b5a32]">
              {mango.name} Ã— {qty}
            </span>
            <span className="font-bold">â‚¹{(mango.price * qty).toLocaleString()}</span>
          </div>
        ))}
        <div className="my-3 border-t border-[#f1c766]/70" />
        <div className="flex justify-between text-xs font-medium text-[#6b5a32]">
          <span>Delivery</span>
          <span className={delivery === 0 ? "font-extrabold text-[#0f766e]" : ""}>
            {delivery === 0 ? "FREE" : `â‚¹${delivery}`}
          </span>
        </div>
        <div className="mt-3 flex justify-between text-base font-black">
          <span>Total</span>
          <span>â‚¹{total.toLocaleString()}</span>
        </div>
      </section>

      <div className="fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 border-t border-[#f1c766]/80 bg-[#fffaf0]/95 px-3 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] shadow-[0_-16px_40px_rgba(18,55,47,0.18)] backdrop-blur-xl">
        <div className="mb-2 flex items-center justify-between px-1 text-xs">
          <span className="font-bold text-[#6b5a32]">
            {pay === "razorpay" ? "Pay securely with Razorpay" : "Confirm cash order"}
          </span>
          <span className="rounded-full bg-[#e8f7ee] px-2.5 py-1 font-black text-[#0f766e]">
            ₹{total.toLocaleString()}
          </span>
        </div>
        <button
          disabled={placing}
          onClick={place}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#12372f] py-4 text-sm font-black text-[#fff7df] shadow-lg shadow-[#12372f]/25 ring-1 ring-[#fbbf24]/30 transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <CreditCard className="h-4 w-4 text-[#fbbf24]" />
          {placing
            ? "Placing orderâ€¦"
            : pay === "cod"
              ? `Place order Â· â‚¹${total.toLocaleString()}`
              : `Pay â‚¹${total.toLocaleString()}`}
        </button>
      </div>
    </div>
  );
}

