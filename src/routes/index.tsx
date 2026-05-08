import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { MangoCard } from "@/components/MangoCard";
import { categories, mangoes } from "@/data/mangoes";
import heroMango from "@/assets/hero-mango.jpg";
import { Sparkles, MapPin, ChevronRight, Search, Bell, Truck, ShieldCheck, Leaf } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mangoé — Premium mangoes, delivered fresh" },
      { name: "description", content: "Shop hand-picked Alphonso, Kesar and more. Overnight delivery from orchard to door." },
    ],
  }),
  component: Home,
});

function Home() {
  const bestsellers = mangoes.filter((m) => m.badge);
  const recommended = mangoes.slice(0, 4);

  return (
    <AppShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[var(--glass)] px-4 pt-4 pb-3 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <MapPin className="h-3 w-3" /> Deliver to
            </div>
            <p className="text-sm font-bold text-foreground">Bandra West, Mumbai <ChevronRight className="inline h-3 w-3" /></p>
          </div>
          <Link to="/account" className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-foreground">
            <Bell className="h-5 w-5" />
          </Link>
        </div>
        <Link to="/categories" className="mt-3 flex items-center gap-2 rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-card)]">
          <Search className="h-4 w-4" />
          Search "Alphonso", "gift box"…
        </Link>
      </header>

      {/* Hero */}
      <section className="px-4 pt-4">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--gradient-hero)] p-5 text-primary-foreground shadow-[var(--shadow-glow)]">
          <div className="relative z-10 max-w-[60%]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide backdrop-blur-md">
              <Sparkles className="h-3 w-3" /> Season 2026
            </span>
            <h1 className="mt-2 text-2xl font-bold leading-tight">The King of Mangoes is here.</h1>
            <p className="mt-1 text-xs opacity-90">Up to 30% off on Ratnagiri Alphonso. Free delivery over ₹999.</p>
            <Link to="/product/$slug" params={{ slug: "ratnagiri-alphonso" }} className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-bold text-primary shadow-lg">
              Shop now <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <img src={heroMango} alt="Premium Alphonso mango" width={1024} height={1024}
               className="absolute -right-8 -bottom-8 h-44 w-44 rounded-full object-cover ring-4 ring-white/30" />
        </div>
      </section>

      {/* USP strip */}
      <section className="mt-4 grid grid-cols-3 gap-2 px-4">
        {[
          { Icon: Truck, t: "Overnight" },
          { Icon: Leaf, t: "Naturally ripened" },
          { Icon: ShieldCheck, t: "100% fresh" },
        ].map(({ Icon, t }) => (
          <div key={t} className="flex flex-col items-center gap-1 rounded-2xl border border-border/60 bg-card p-3 text-center shadow-[var(--shadow-card)]">
            <Icon className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-medium text-muted-foreground">{t}</span>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between px-4">
          <h2 className="text-base font-bold text-foreground">Shop by variety</h2>
          <Link to="/categories" className="text-xs font-semibold text-primary">See all</Link>
        </div>
        <div className="flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => (
            <Link key={c.id} to="/categories" className="flex shrink-0 flex-col items-center gap-1.5">
              <div className={`grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${c.tint} text-2xl shadow-[var(--shadow-card)] ring-1 ring-border/60`}>
                {c.emoji}
              </div>
              <span className="text-[11px] font-medium text-foreground">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* AI recommendations */}
      <section className="mt-6 px-4">
        <div className="rounded-3xl border border-mango/30 bg-gradient-to-br from-mango/15 to-primary/5 p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--gradient-mango)] text-mango-foreground"><Sparkles className="h-4 w-4" /></span>
            <div>
              <h2 className="text-sm font-bold">Picked for you by AI</h2>
              <p className="text-[11px] text-muted-foreground">Based on your taste & season</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {recommended.map((m) => <MangoCard key={m.id} mango={m} />)}
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between px-4">
          <h2 className="text-base font-bold">Bestsellers this week</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 px-4">
          {bestsellers.map((m) => <MangoCard key={m.id} mango={m} />)}
        </div>
      </section>

      <p className="mt-8 px-4 text-center text-[11px] text-muted-foreground">Made with 🥭 in India</p>
    </AppShell>
  );
}