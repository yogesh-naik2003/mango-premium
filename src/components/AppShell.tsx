import { Link, useLocation } from "@tanstack/react-router";
import { Home, Search, Heart, ShoppingBag, User } from "lucide-react";
import { useShop } from "@/store/shop";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

const tabs = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/categories", icon: Search, label: "Browse" },
  { to: "/wishlist", icon: Heart, label: "Wishlist" },
  { to: "/cart", icon: ShoppingBag, label: "Cart" },
  { to: "/account", icon: User, label: "Account" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { cartCount } = useShop();

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background pb-20">
      <main className="flex-1">{children}</main>
      <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border/60 bg-[var(--glass)] backdrop-blur-xl">
        <ul className="grid grid-cols-5">
          {tabs.map((t) => {
            const active = pathname === t.to || (t.to !== "/" && pathname.startsWith(t.to));
            const Icon = t.icon;
            return (
              <li key={t.to}>
                <Link
                  to={t.to}
                  className={cn(
                    "relative flex flex-col items-center gap-1 py-3 text-xs transition-colors",
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className="relative">
                    <Icon className={cn("h-5 w-5 transition-transform", active && "scale-110")} strokeWidth={active ? 2.5 : 2} />
                    {t.to === "/cart" && cartCount > 0 && (
                      <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--gradient-mango)] px-1 text-[10px] font-bold text-mango-foreground shadow-[var(--shadow-glow)]">
                        {cartCount}
                      </span>
                    )}
                  </span>
                  <span className={cn(active && "font-semibold")}>{t.label}</span>
                  {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[var(--gradient-primary)]" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}