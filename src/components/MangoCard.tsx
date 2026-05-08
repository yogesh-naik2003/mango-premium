import { Link } from "@tanstack/react-router";
import { Heart, Plus, Star } from "lucide-react";
import { useShop } from "@/store/shop";
import type { Mango } from "@/data/mangoes";
import { cn } from "@/lib/utils";

export function MangoCard({ mango }: { mango: Mango }) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.includes(mango.id);
  const off = Math.round(((mango.mrp - mango.price) / mango.mrp) * 100);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
      <Link to="/product/$slug" params={{ slug: mango.slug }} className="relative aspect-square overflow-hidden bg-[var(--gradient-sunset)]">
        <img
          src={mango.image}
          alt={mango.name}
          loading="lazy"
          width={400}
          height={400}
          className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
        />
        {mango.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--gradient-mango)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mango-foreground shadow-[var(--shadow-glow)]">
            {mango.badge}
          </span>
        )}
        {off > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            {off}% OFF
          </span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); toggleWishlist(mango.id); }}
          className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-[var(--glass)] backdrop-blur-md ring-1 ring-[var(--glass-border)] transition-transform active:scale-90"
          aria-label="Toggle wishlist"
        >
          <Heart className={cn("h-4 w-4", wished ? "fill-destructive text-destructive" : "text-foreground")} />
        </button>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Star className="h-3 w-3 fill-mango text-mango" />
          <span className="font-semibold text-foreground">{mango.rating}</span>
          <span>({mango.reviews})</span>
        </div>
        <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{mango.name}</h3>
        <p className="line-clamp-1 text-[11px] text-muted-foreground">{mango.unit}</p>
        <div className="mt-1 flex items-end justify-between">
          <div>
            <p className="text-base font-bold text-foreground">₹{mango.price}</p>
            <p className="text-[11px] text-muted-foreground line-through">₹{mango.mrp}</p>
          </div>
          <button
            onClick={() => addToCart(mango.id)}
            className="grid h-9 w-9 place-items-center rounded-full bg-[var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-soft)] transition-transform active:scale-90"
            aria-label="Add to cart"
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </article>
  );
}