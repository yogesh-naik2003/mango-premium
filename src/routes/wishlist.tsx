import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useShop } from "@/store/shop";
import { mangoes } from "@/data/mangoes";
import { MangoCard } from "@/components/MangoCard";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Mangoé" }] }),
  component: Wishlist,
});

function Wishlist() {
  const { wishlist } = useShop();
  const items = mangoes.filter((m) => wishlist.includes(m.id));
  return (
    <AppShell>
      <header className="sticky top-0 z-30 bg-[var(--glass)] px-4 pt-5 pb-3 backdrop-blur-xl">
        <h1 className="text-xl font-bold">Wishlist</h1>
        <p className="text-xs text-muted-foreground">{items.length} saved</p>
      </header>
      {items.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-3 px-6 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-[var(--gradient-sunset)]">
            <Heart className="h-8 w-8 text-mango-deep" />
          </div>
          <h2 className="text-lg font-bold">Nothing saved yet</h2>
          <p className="text-sm text-muted-foreground">
            Tap the heart on any mango to save it here.
          </p>
          <Link
            to="/categories"
            className="mt-2 rounded-full bg-[var(--gradient-primary)] px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            Browse
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-3 px-4 pt-4">
          {items.map((m) => (
            <MangoCard key={m.id} mango={m} />
          ))}
        </section>
      )}
    </AppShell>
  );
}
