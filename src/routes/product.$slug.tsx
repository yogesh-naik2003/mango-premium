import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Heart, Star, Minus, Plus, Truck, Leaf, ShieldCheck, Share2 } from "lucide-react";
import { getMango, mangoes } from "@/data/mangoes";
import { useShop } from "@/store/shop";
import { MangoCard } from "@/components/MangoCard";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const m = getMango(params.slug);
    if (!m) throw notFound();
    return m;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Mangoé` },
          { name: "description", content: loaderData.description.slice(0, 150) },
          { property: "og:title", content: `${loaderData.name} — Mangoé` },
          { property: "og:image", content: loaderData.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-bold">Mango not found</h1>
        <Link to="/" className="mt-3 inline-block text-primary underline">Back to home</Link>
      </div>
    </div>
  ),
});

function ProductPage() {
  const m = Route.useLoaderData();
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const nav = useNavigate();
  const [qty, setQty] = useState(1);
  const wished = wishlist.includes(m.id);
  const off = Math.round(((m.mrp - m.price) / m.mrp) * 100);
  const related = mangoes.filter((x) => x.id !== m.id).slice(0, 4);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-28">
      <div className="relative">
        <div className="aspect-square w-full bg-[var(--gradient-sunset)]">
          <img src={m.image} alt={m.name} width={800} height={800} className="h-full w-full object-contain p-8" />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button onClick={() => nav({ to: "/" })} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--glass)] backdrop-blur-md ring-1 ring-[var(--glass-border)]">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <button className="grid h-10 w-10 place-items-center rounded-full bg-[var(--glass)] backdrop-blur-md ring-1 ring-[var(--glass-border)]">
              <Share2 className="h-4 w-4" />
            </button>
            <button onClick={() => toggleWishlist(m.id)} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--glass)] backdrop-blur-md ring-1 ring-[var(--glass-border)]">
              <Heart className={cn("h-4 w-4", wished && "fill-destructive text-destructive")} />
            </button>
          </div>
        </div>
      </div>

      <div className="-mt-6 rounded-t-3xl bg-card px-5 pt-5 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-primary">{m.tagline}</p>
            <h1 className="mt-0.5 text-2xl font-bold">{m.name}</h1>
            <p className="text-xs text-muted-foreground">{m.origin} · {m.unit}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary">
            <Star className="h-3 w-3 fill-mango text-mango" /> {m.rating}
          </div>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-3xl font-bold">₹{m.price}</span>
          <span className="text-sm text-muted-foreground line-through">₹{m.mrp}</span>
          {off > 0 && <span className="rounded-md bg-mango/20 px-2 py-0.5 text-xs font-bold text-mango-deep">{off}% OFF</span>}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { Icon: Truck, t: "Overnight delivery" },
            { Icon: Leaf, t: "Hay-ripened" },
            { Icon: ShieldCheck, t: "Quality assured" },
          ].map(({ Icon, t }) => (
            <div key={t} className="rounded-2xl bg-secondary p-2.5 text-center">
              <Icon className="mx-auto h-4 w-4 text-primary" />
              <p className="mt-1 text-[10px] font-medium text-muted-foreground">{t}</p>
            </div>
          ))}
        </div>

        <section className="mt-5">
          <h2 className="text-sm font-bold">About this mango</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{m.description}</p>
        </section>

        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Reviews ({m.reviews.toLocaleString()})</h2>
            <span className="text-xs text-primary">View all</span>
          </div>
          <div className="mt-3 space-y-3">
            {[
              { n: "Priya S.", r: 5, t: "Best Alphonso I've had outside Ratnagiri. Beautifully ripened." },
              { n: "Rahul M.", r: 5, t: "Delivered chilled and perfectly ripe. Worth every rupee." },
            ].map((rv) => (
              <div key={rv.n} className="rounded-2xl border border-border/60 bg-background p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{rv.n}</span>
                  <span className="flex">{Array.from({ length: rv.r }).map((_, i) => <Star key={i} className="h-3 w-3 fill-mango text-mango" />)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{rv.t}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-sm font-bold">You might also like</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {related.map((r) => <MangoCard key={r.id} mango={r} />)}
          </div>
        </section>
      </div>

      {/* Bottom action bar */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border/60 bg-[var(--glass)] p-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border bg-card p-1">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-5 text-center text-sm font-bold">{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => { addToCart(m.id, qty); toast.success(`${qty} × ${m.name} added to cart`); }}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--gradient-primary)] py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] active:scale-[0.98]"
          >
            Add to cart · ₹{(m.price * qty).toLocaleString()}
          </button>
        </div>
      </div>
    </div>
  );
}