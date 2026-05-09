import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, Tag, ShieldCheck, Truck, Sparkles } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart - Mangoe" }] }),
  component: Cart,
});

function Cart() {
  const { cartDetailed, updateQty, removeFromCart, cartTotal } = useShop();
  const delivery = cartTotal > 0 && cartTotal < 999 ? 49 : 0;
  const total = cartTotal + delivery;
  const freeDeliveryLeft = Math.max(999 - cartTotal, 0);
  const freeDeliveryProgress = Math.min((cartTotal / 999) * 100, 100);

  return (
    <AppShell>
      <div className="min-h-screen bg-[linear-gradient(180deg,#fff7df_0%,#f7fbef_45%,#e8f7ee_100%)] pb-40 text-[#12372f]">
        <header className="sticky top-0 z-30 border-b border-[#f1c766]/70 bg-[#fffaf0]/95 px-4 pt-5 pb-3 shadow-sm backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#c2410c]">
                Fresh checkout
              </p>
              <h1 className="text-xl font-extrabold">Your cart</h1>
            </div>
            <span className="rounded-full bg-[#12372f] px-3 py-1 text-xs font-bold text-[#fff7df]">
              {cartDetailed.length} item(s)
            </span>
          </div>
        </header>

        {cartDetailed.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-4 mt-16 flex flex-col items-center gap-3 rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] px-6 py-10 text-center shadow-lg shadow-[#12372f]/10"
          >
            <motion.div
              initial={false}
              animate={{ y: [0, -6, 0], rotate: [0, 2, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="grid h-24 w-24 place-items-center rounded-full bg-[linear-gradient(145deg,#fff1b8,#e8f7ee)] shadow-inner"
            >
              <ShoppingBag className="h-10 w-10 text-[#0f766e]" />
            </motion.div>
            <h2 className="text-lg font-extrabold">Your cart is empty</h2>
            <p className="max-w-64 text-sm leading-relaxed text-[#6b5a32]">
              Add premium mangoes, gift boxes, or family packs to start your order.
            </p>
            <Link
              to="/categories"
              className="mt-2 rounded-full bg-[#12372f] px-6 py-3 text-sm font-bold text-[#fff7df] shadow-lg shadow-[#12372f]/20"
            >
              Browse mangoes
            </Link>
          </motion.div>
        ) : (
          <>
            <section className="px-4 pt-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-[#f1c766]/80 bg-[linear-gradient(135deg,#12372f,#0f766e)] p-4 text-[#fff7df] shadow-lg shadow-[#12372f]/15"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#fbbf24]">
                      Cart summary
                    </p>
                    <h2 className="mt-1 text-lg font-extrabold">
                      {delivery === 0 ? "Free delivery unlocked" : "Unlock free delivery"}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#fef3c7]">
                      {delivery === 0
                        ? "Your mangoes ship with no delivery fee."
                        : `Add ₹${freeDeliveryLeft.toLocaleString()} more for free delivery.`}
                    </p>
                  </div>
                  <Truck className="h-8 w-8 shrink-0 text-[#fbbf24]" />
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${freeDeliveryProgress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="h-full rounded-full bg-[#fbbf24]"
                  />
                </div>
              </motion.div>
            </section>

            <ul className="flex flex-col gap-3 px-4 pt-4">
              {cartDetailed.map(({ mango, qty }, index) => (
                <motion.li
                  key={mango.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  className="flex gap-3 rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] p-3 shadow-sm shadow-[#12372f]/5"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#fff1b8,#e8f7ee)]">
                    <img
                      src={mango.image}
                      alt={mango.name}
                      width={160}
                      height={160}
                      className="h-full w-full object-contain p-2 drop-shadow-md"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-extrabold text-[#12372f]">
                          {mango.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium text-[#7c5a22]">
                          {mango.unit}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(mango.id)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#fff1e6] text-[#c2410c] transition-transform active:scale-90"
                        aria-label={`Remove ${mango.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <span className="text-base font-extrabold text-[#0f766e]">
                        ₹{(mango.price * qty).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1 rounded-full border border-[#f1c766]/80 bg-white/80 p-1 shadow-inner">
                        <button
                          onClick={() => updateQty(mango.id, qty - 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-[#12372f] transition-colors hover:bg-[#fff1b8]"
                          aria-label={`Decrease ${mango.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold text-[#12372f]">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateQty(mango.id, qty + 1)}
                          className="grid h-8 w-8 place-items-center rounded-full bg-[#12372f] text-[#fff7df] shadow-sm transition-transform active:scale-90"
                          aria-label={`Increase ${mango.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-4 mt-4 flex items-center gap-2 rounded-2xl border border-dashed border-[#c2410c]/50 bg-[#fff1e6] px-3 py-3 text-xs text-[#12372f]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#fbbf24] text-[#12372f]">
                <Tag className="h-4 w-4" />
              </span>
              <div>
                <span className="font-extrabold text-[#c2410c]">SEASON30</span>
                <span className="text-[#6b5a32]"> - extra ₹100 off above ₹1499</span>
              </div>
            </motion.div>

            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-4 mt-4 rounded-3xl border border-[#f1c766]/80 bg-white/85 p-4 text-sm shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0f766e]" />
                <h2 className="font-extrabold text-[#12372f]">Bill details</h2>
              </div>
              <div className="flex justify-between text-[#6b5a32]">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="mt-2 flex justify-between text-[#6b5a32]">
                <span>Delivery</span>
                <span className={delivery === 0 ? "font-bold text-[#0f766e]" : ""}>
                  {delivery === 0 ? "FREE" : `₹${delivery}`}
                </span>
              </div>
              <div className="my-3 border-t border-[#f1c766]/70" />
              <div className="flex justify-between text-base font-extrabold text-[#12372f]">
                <span>Total</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
            </motion.section>

            <div className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] left-1/2 z-50 w-full max-w-md -translate-x-1/2 border-t border-[#f1c766]/70 bg-[#fffaf0]/95 p-3 shadow-[0_-12px_30px_rgba(18,55,47,0.12)] backdrop-blur-xl">
              <Link
                to="/checkout"
                className="flex items-center justify-center gap-2 rounded-full bg-[#12372f] py-3.5 text-sm font-extrabold text-[#fff7df] shadow-lg shadow-[#12372f]/20 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-[#fbbf24]" />
                Proceed to checkout · ₹{total.toLocaleString()}
              </Link>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
