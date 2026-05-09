import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { mangoes, type Mango } from "@/data/mangoes";

type CartItem = { id: string; qty: number };

type ShopCtx = {
  cart: CartItem[];
  wishlist: string[];
  addToCart: (id: string, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  toggleWishlist: (id: string) => void;
  cartCount: number;
  cartTotal: number;
  cartDetailed: (CartItem & { mango: Mango })[];
  clearCart: () => void;
};

const Ctx = createContext<ShopCtx | null>(null);

const safeParse = <T,>(v: string | null, fallback: T): T => {
  try {
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setCart(safeParse(localStorage.getItem("mg_cart"), []));
    setWishlist(safeParse(localStorage.getItem("mg_wish"), []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("mg_cart", JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem("mg_wish", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const addToCart = (id: string, qty = 1) =>
    setCart((c) => {
      const e = c.find((i) => i.id === id);
      return e ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) : [...c, { id, qty }];
    });
  const removeFromCart = (id: string) => setCart((c) => c.filter((i) => i.id !== id));
  const updateQty = (id: string, qty: number) =>
    setCart((c) =>
      qty <= 0 ? c.filter((i) => i.id !== id) : c.map((i) => (i.id === id ? { ...i, qty } : i)),
    );
  const toggleWishlist = (id: string) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const clearCart = () => setCart([]);

  const cartDetailed = cart
    .map((c) => ({ ...c, mango: mangoes.find((m) => m.id === c.id)! }))
    .filter((c) => c.mango);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartDetailed.reduce((s, i) => s + i.mango.price * i.qty, 0);

  return (
    <Ctx.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQty,
        toggleWishlist,
        cartCount,
        cartTotal,
        cartDetailed,
        clearCart,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useShop = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShop must be used inside ShopProvider");
  return c;
};
