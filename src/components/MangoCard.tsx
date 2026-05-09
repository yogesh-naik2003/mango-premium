import { Link } from "@tanstack/react-router";
import { Heart, Plus, Star } from "lucide-react";
import { useShop } from "@/store/shop";
import type { Mango } from "@/data/mangoes";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function MangoCard({ mango }: { mango: Mango }) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.includes(mango.id);
  const off = Math.round(((mango.mrp - mango.price) / mango.mrp) * 100);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#f1c766]/75 bg-[#fffaf0] text-[#12372f] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg hover:shadow-[#12372f]/10">
      <Link
        to="/product/$slug"
        params={{ slug: mango.slug }}
        className="relative aspect-square overflow-hidden bg-[linear-gradient(145deg,#fff2b8,#e8f7ee)]"
      >
        <img
          src={mango.image}
          alt={mango.name}
          loading="lazy"
          width={400}
          height={400}
          className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-110"
        />
        {mango.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-[#fbbf24] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#12372f] shadow-sm">
            {mango.badge}
          </span>
        )}
        {off > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-[#c2410c] px-2 py-0.5 text-[10px] font-bold text-white">
            {off}% OFF
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(mango.id);
            toast.success(wished ? "Removed from wishlist" : "Saved to wishlist");
          }}
          className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#12372f] shadow-sm ring-1 ring-[#f1c766]/75 backdrop-blur-md transition-transform active:scale-90"
          aria-label="Toggle wishlist"
        >
          <Heart
            className={cn("h-4 w-4", wished ? "fill-red-500 text-red-500" : "text-[#12372f]")}
          />
        </button>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-center gap-1 text-[11px] text-[#7c5a22]">
          <Star className="h-3 w-3 fill-[#f59e0b] text-[#f59e0b]" />
          <span className="font-semibold text-[#12372f]">{mango.rating}</span>
          <span>({mango.reviews})</span>
        </div>
        <h3 className="line-clamp-1 text-sm font-semibold text-[#12372f]">{mango.name}</h3>
        <p className="line-clamp-1 text-[11px] text-[#7c5a22]">{mango.unit}</p>
        <div className="mt-1 flex items-end justify-between">
          <div>
            <p className="text-base font-bold text-[#0f766e]">₹{mango.price}</p>
            <p className="text-[11px] text-[#9a7a3c] line-through">₹{mango.mrp}</p>
          </div>
          <button
            onClick={() => {
              addToCart(mango.id);
              toast.success(`${mango.name} added to cart`);
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-[#12372f] text-[#fff7df] shadow-sm transition-all hover:bg-[#0f766e] hover:shadow-md hover:shadow-emerald-700/25 active:scale-90"
            aria-label="Add to cart"
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </article>
  );
}
