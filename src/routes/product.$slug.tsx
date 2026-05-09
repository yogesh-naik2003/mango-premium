import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  Star,
  Minus,
  Plus,
  Truck,
  Leaf,
  ShieldCheck,
  Share2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { MangoCard } from "@/components/MangoCard";
import { getMango, mangoes } from "@/data/mangoes";
import { cn } from "@/lib/utils";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const m = getMango(params.slug);
    if (!m) throw notFound();
    return m;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} - Mangoe` },
          { name: "description", content: loaderData.description.slice(0, 150) },
          { property: "og:title", content: `${loaderData.name} - Mangoe` },
          { property: "og:image", content: loaderData.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-[#fff7df] p-6 text-center text-[#12372f]">
      <div>
        <h1 className="text-xl font-extrabold">Mango not found</h1>
        <Link to="/" className="mt-3 inline-block font-bold text-[#0f766e] underline">
          Back to home
        </Link>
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

  const shareProduct = async () => {
    const url = typeof window === "undefined" ? `/product/${m.slug}` : window.location.href;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: m.name, text: m.tagline, url });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied");
      } else {
        toast.info(url);
      }
    } catch {
      toast.error("Could not share this product");
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[linear-gradient(180deg,#fff7df_0%,#f7fbef_45%,#e8f7ee_100%)] pb-36 text-[#12372f]">
      <section className="relative overflow-hidden">
        <div className="relative min-h-[390px] bg-[linear-gradient(145deg,#12372f_0%,#0f766e_56%,#f59e0b_100%)] px-4 pb-10 pt-4 text-white">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(255,255,255,.2)_34%,transparent_66%)] opacity-70" />

          <div className="relative z-10 flex items-center justify-between">
            <button
              onClick={() => nav({ to: "/" })}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-md"
              aria-label="Back to home"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              <button
                onClick={shareProduct}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-md"
                aria-label="Share product"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  toggleWishlist(m.id);
                  toast.success(wished ? "Removed from wishlist" : "Saved to wishlist");
                }}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-md"
                aria-label="Toggle wishlist"
              >
                <Heart className={cn("h-4 w-4", wished && "fill-red-500 text-red-500")} />
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 pt-7"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#fbbf24]" />
              {m.tagline}
            </span>
            <h1 className="mt-3 max-w-[72%] text-3xl font-extrabold leading-tight">{m.name}</h1>
            <p className="mt-2 max-w-[66%] text-xs leading-relaxed text-[#fef3c7]">
              {m.origin} · {m.unit}
            </p>
          </motion.div>

          <motion.img
            initial={false}
            animate={{ y: [0, -8, 0], rotate: [0, 1.5, 0], scale: [1, 1.04, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            src={m.image}
            alt={m.name}
            width={800}
            height={800}
            className="absolute bottom-4 right-0 z-10 h-56 w-56 object-contain drop-shadow-[0_22px_32px_rgba(18,55,47,0.42)]"
          />
        </div>
      </section>

      <main className="-mt-8 space-y-5 px-4">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-20 rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] p-4 shadow-lg shadow-[#12372f]/10"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#c2410c]">
                Premium harvest
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#0f766e]">₹{m.price}</span>
                <span className="text-sm text-[#9a7a3c] line-through">₹{m.mrp}</span>
                {off > 0 && (
                  <span className="rounded-full bg-[#fff1e6] px-2 py-1 text-xs font-extrabold text-[#c2410c]">
                    {off}% OFF
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-[#12372f] px-3 py-1.5 text-xs font-extrabold text-[#fff7df]">
              <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" /> {m.rating}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { Icon: Truck, t: "Overnight" },
              { Icon: Leaf, t: "Hay-ripened" },
              { Icon: ShieldCheck, t: "Quality" },
            ].map(({ Icon, t }) => (
              <motion.div
                key={t}
                whileTap={{ scale: 0.96 }}
                className="rounded-2xl border border-[#f1c766]/70 bg-white/80 p-3 text-center"
              >
                <Icon className="mx-auto h-4 w-4 text-[#0f766e]" />
                <p className="mt-1 text-[10px] font-bold text-[#7c5a22]">{t}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl border border-[#f1c766]/80 bg-white/85 p-4 shadow-sm"
        >
          <h2 className="text-sm font-extrabold">About this mango</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6b5a32]">{m.description}</p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Reviews ({m.reviews.toLocaleString()})</h2>
            <button
              onClick={() => toast.info("All reviews are loaded for this demo")}
              className="text-xs font-bold text-[#c2410c]"
            >
              View all
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {[
              {
                n: "Priya S.",
                r: 5,
                t: "Best Alphonso I've had outside Ratnagiri. Beautifully ripened.",
              },
              {
                n: "Rahul M.",
                r: 5,
                t: "Delivered chilled and perfectly ripe. Worth every rupee.",
              },
            ].map((rv) => (
              <div key={rv.n} className="rounded-2xl border border-[#f1c766]/70 bg-white/85 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">{rv.n}</span>
                  <span className="flex">
                    {Array.from({ length: rv.r }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-[#fbbf24] text-[#fbbf24]" />
                    ))}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#6b5a32]">{rv.t}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <section>
          <h2 className="text-sm font-extrabold">You might also like</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {related.map((r) => (
              <MangoCard key={r.id} mango={r} />
            ))}
          </div>
        </section>
      </main>

      <div className="fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 border-t border-[#f1c766]/70 bg-[#fffaf0]/95 p-3 shadow-[0_-14px_34px_rgba(18,55,47,0.16)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-[#f1c766]/80 bg-white/90 p-1 shadow-inner">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="grid h-9 w-9 place-items-center rounded-full text-[#12372f] transition-colors hover:bg-[#fff1b8]"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center text-sm font-extrabold text-[#12372f]">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-[#12372f] text-[#fff7df] shadow-sm transition-transform active:scale-90"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => {
              addToCart(m.id, qty);
              toast.success(`${qty} × ${m.name} added to cart`);
            }}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#12372f] px-4 py-3 text-sm font-extrabold text-[#fff7df] shadow-lg shadow-[#12372f]/20 active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4 text-[#fbbf24]" />
            Add to cart · ₹{(m.price * qty).toLocaleString()}
          </button>
        </div>
      </div>
    </div>
  );
}
