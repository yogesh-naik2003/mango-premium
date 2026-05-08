import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useShop } from "@/store/shop";
import { Minus, Plus, Trash2, ShoppingBag, Tag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Mangoé" }] }),
  component: Cart,
});

function Cart() {
  const { cartDetailed, updateQty, removeFromCart, cartTotal } = useShop();
  const delivery = cartTotal > 0 && cartTotal < 999 ? 49 : 0;
  const total = cartTotal + delivery;

  return (
    <AppShell>
      <header className="sticky top-0 z-30 bg-[var(--glass)] px-4 pt-5 pb-3 backdrop-blur-xl">
        <h1 className="text-xl font-bold">Your cart</h1>
        <p className="text-xs text-muted-foreground">{cartDetailed.length} item(s)</p>
      </header>

      {cartDetailed.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-3 px-6 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-[var(--gradient-sunset)]">
            <ShoppingBag className="h-8 w-8 text-mango-deep" />
          </div>
          <h2 className="text-lg font-bold">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">Add some juicy mangoes to get started.</p>
          <Link to="/categories" className="mt-2 rounded-full bg-[var(--gradient-primary)] px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)]">
            Browse mangoes
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3 px-4 pt-4">
            {cartDetailed.map(({ mango, qty }) => (
              <li key={mango.id} className="flex gap-3 rounded-2xl border border-border/60 bg-card p-3 shadow-[var(--shadow-card)]">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--gradient-sunset)]">
                  <img src={mango.image} alt={mango.name} width={160} height={160} className="h-full w-full object-contain p-1" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between">
                    <h3 className="text-sm font-semibold">{mango.name}</h3>
                    <button onClick={() => removeFromCart(mango.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{mango.unit}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-sm font-bold">₹{(mango.price * qty).toLocaleString()}</span>
                    <div className="flex items-center gap-2 rounded-full border border-border bg-background p-0.5">
                      <button onClick={() => updateQty(mango.id, qty - 1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold">{qty}</span>
                      <button onClick={() => updateQty(mango.id, qty + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-[var(--gradient-primary)] text-primary-foreground">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mx-4 mt-4 flex items-center gap-2 rounded-2xl border border-dashed border-mango bg-mango/10 px-3 py-2.5 text-xs">
            <Tag className="h-4 w-4 text-mango-deep" />
            <span className="font-semibold text-mango-deep">SEASON30</span>
            <span className="text-muted-foreground">— extra ₹100 off above ₹1499</span>
          </div>

          <section className="mx-4 mt-4 rounded-2xl border border-border/60 bg-card p-4 text-sm shadow-[var(--shadow-card)]">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
            <div className="mt-2 flex justify-between text-muted-foreground"><span>Delivery</span><span>{delivery === 0 ? "FREE" : `₹${delivery}`}</span></div>
            <div className="my-3 border-t border-border" />
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
          </section>

          <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border/60 bg-[var(--glass)] p-3 backdrop-blur-xl">
            <Link to="/checkout" className="flex items-center justify-center rounded-full bg-[var(--gradient-primary)] py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)]">
              Proceed to checkout · ₹{total.toLocaleString()}
            </Link>
          </div>
        </>
      )}
    </AppShell>
  );
}