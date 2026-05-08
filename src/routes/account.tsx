import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Package, MapPin, CreditCard, Bell, HelpCircle, LogOut, ChevronRight, Sparkles, Truck, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account — Mangoé" }] }),
  component: Account,
});

const orders = [
  { id: "MGO-2026-0142", status: "Out for delivery", eta: "Today, by 7 PM", items: "Ratnagiri Alphonso × 1", total: 899, step: 2 },
  { id: "MGO-2026-0118", status: "Delivered", eta: "May 4", items: "Royal Gift Box", total: 1899, step: 3 },
];

const links = [
  { Icon: Package, label: "My orders", to: "/account" },
  { Icon: MapPin, label: "Addresses", to: "/account" },
  { Icon: CreditCard, label: "Payment methods", to: "/account" },
  { Icon: Bell, label: "Notifications", to: "/account" },
  { Icon: HelpCircle, label: "Help & support", to: "/account" },
] as const;

function Account() {
  return (
    <AppShell>
      <header className="bg-[var(--gradient-hero)] px-5 pb-10 pt-8 text-primary-foreground">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-white/25 text-xl font-bold backdrop-blur-md ring-2 ring-white/40">AS</div>
          <div>
            <p className="text-lg font-bold">Aarav Sharma</p>
            <p className="text-xs opacity-80">+91 98765 43210</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2 rounded-2xl bg-white/15 p-3 backdrop-blur-md ring-1 ring-white/20">
          <Sparkles className="h-5 w-5 shrink-0" />
          <div className="text-xs">
            <p className="font-bold">Mangoé Gold member</p>
            <p className="opacity-80">Free delivery on every order this season.</p>
          </div>
        </div>
      </header>

      <section className="-mt-6 px-4">
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-card)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold">Active order</h2>
            <span className="text-xs text-primary">Track</span>
          </div>
          <p className="text-sm font-semibold">{orders[0].items}</p>
          <p className="text-xs text-muted-foreground">{orders[0].id} · {orders[0].eta}</p>
          <div className="mt-3 flex items-center gap-2">
            {["Confirmed", "Packed", "Out for delivery", "Delivered"].map((label, i) => (
              <div key={label} className="flex flex-1 items-center gap-2">
                <div className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${i <= orders[0].step ? "bg-[var(--gradient-primary)] text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                  {i < orders[0].step ? <CheckCircle2 className="h-3.5 w-3.5" /> : i === orders[0].step ? <Truck className="h-3.5 w-3.5" /> : i + 1}
                </div>
                {i < 3 && <span className={`h-0.5 flex-1 rounded-full ${i < orders[0].step ? "bg-primary" : "bg-secondary"}`} />}
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            <span>Confirmed</span><span>Packed</span><span>Shipping</span><span>Delivered</span>
          </div>
        </div>
      </section>

      <section className="mt-5 px-4">
        <h2 className="mb-2 text-sm font-bold">Past orders</h2>
        <ul className="space-y-2">
          {orders.slice(1).map((o) => (
            <li key={o.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-3 shadow-[var(--shadow-card)]">
              <div>
                <p className="text-sm font-semibold">{o.items}</p>
                <p className="text-[11px] text-muted-foreground">{o.id} · {o.eta}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">₹{o.total}</p>
                <p className="text-[10px] font-semibold text-primary">{o.status}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5 px-4">
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[var(--shadow-card)]">
          {links.map(({ Icon, label, to }) => (
            <li key={label}>
              <Link to={to} className="flex items-center gap-3 p-3.5 hover:bg-secondary/40">
                <Icon className="h-4 w-4 text-primary" />
                <span className="flex-1 text-sm font-medium">{label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Link to="/login" className="mx-4 mt-5 flex items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3 text-sm font-semibold text-destructive">
        <LogOut className="h-4 w-4" /> Sign out
      </Link>
      <p className="mt-4 text-center text-[10px] text-muted-foreground">Mangoé v1.0 · Made in India</p>
    </AppShell>
  );
}