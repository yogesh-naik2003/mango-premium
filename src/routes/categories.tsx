import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MangoCard } from "@/components/MangoCard";
import { categories, mangoes } from "@/data/mangoes";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/categories")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
    category: typeof search.category === "string" ? search.category : "all",
  }),
  head: () => ({
    meta: [
      { title: "Browse mangoes — Mangoé" },
      { name: "description", content: "Browse Alphonso, Kesar, Dasheri, Langra and gift boxes." },
    ],
  }),
  component: Browse,
});

function Browse() {
  const search = Route.useSearch();
  const [active, setActive] = useState<string>(search.category);
  const [q, setQ] = useState(search.q);

  const filtered = mangoes.filter((m) => {
    const cat = active === "all" || m.category === active;
    const matches =
      !q ||
      m.name.toLowerCase().includes(q.toLowerCase()) ||
      m.origin.toLowerCase().includes(q.toLowerCase());
    return cat && matches;
  });

  return (
    <AppShell>
      <header className="sticky top-0 z-30 bg-[var(--glass)] px-4 pt-5 pb-3 backdrop-blur-xl">
        <h1 className="text-xl font-bold">Browse</h1>
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-border/60 bg-card px-3 py-2.5 shadow-[var(--shadow-card)]">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search mangoes, origins…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: "all", name: "All", emoji: "🥭" }, ...categories].map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                active === c.id
                  ? "border-transparent bg-[var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-soft)]"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              <span>{c.emoji}</span> {c.name}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 px-4 pt-4">
        {filtered.map((m) => (
          <MangoCard key={m.id} mango={m} />
        ))}
      </section>
      {filtered.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No mangoes match your search.
        </p>
      )}
    </AppShell>
  );
}
