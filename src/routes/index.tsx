import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronRight,
  Gift,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { MangoCard } from "@/components/MangoCard";
import { categories, mangoes } from "@/data/mangoes";
import { getCurrentUser, type PublicUser } from "@/lib/auth";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mangoe - Premium mangoes, delivered fresh" },
      {
        name: "description",
        content:
          "Shop hand-picked Alphonso, Kesar and more. Overnight delivery from orchard to door.",
      },
    ],
  }),
  component: Home,
});

const categoryImages: Record<string, string> = {
  premium: mangoes[2].image,
  alphonso: mangoes[0].image,
  kesar: mangoes[1].image,
  organic: mangoes[4].image,
  "gift-box": mangoes[5].image,
  combo: mangoes[5].image,
};

type SavedAddress = {
  label?: string;
  line?: string;
};

function readSavedAddress() {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem("mg_account_address");
    return raw ? (JSON.parse(raw) as SavedAddress) : null;
  } catch {
    return null;
  }
}

function formatDeliveryLocation(address: SavedAddress | null) {
  const line = address?.line?.trim();
  if (!line) return "Set delivery location";
  if (line.toLowerCase().startsWith("current location:")) return "Current location";

  const parts = line
    .split(",")
    .map((part) => part.trim().replace(/\s+\d{5,6}\b/g, ""))
    .filter(Boolean);

  if (parts.length >= 2) return parts.slice(-2).join(", ");
  return parts[0] ?? "Set delivery location";
}

const promoSlides = [
  {
    label: "Season 2026",
    title: "Ratnagiri Alphonso is here.",
    copy: "Floral, buttery, GI-tagged mangoes. Free delivery over ₹999.",
    to: "/product/$slug" as const,
    slug: "ratnagiri-alphonso",
  },
  {
    label: "Gifting",
    title: "Royal boxes for special days.",
    copy: "Curated premium mangoes packed in a gift-ready crate.",
    to: "/product/$slug" as const,
    slug: "royal-gift-box",
  },
] as const;

const heroVarieties = [
  {
    mango: mangoes[0],
    label: "Season 2026",
    title: "Ratnagiri Alphonso is here.",
    copy: "Floral, buttery, GI-tagged mangoes from the Konkan coast.",
    gradient: "linear-gradient(135deg, #12372f 0%, #0f766e 44%, #f59e0b 100%)",
  },
  {
    mango: mangoes[1],
    label: "Premium Pick",
    title: "Gir Kesar for rich shakes.",
    copy: "Bright saffron pulp with a sweetness that stays.",
    gradient: "linear-gradient(135deg, #164e3f 0%, #a16207 48%, #fb7185 100%)",
  },
  {
    mango: mangoes[2],
    label: "Family Value",
    title: "Dasheri for everyday dessert.",
    copy: "Honey-sweet, fiberless mangoes for chilled summer plates.",
    gradient: "linear-gradient(135deg, #1f4d3a 0%, #ca8a04 48%, #ea580c 100%)",
  },
  {
    mango: mangoes[3],
    label: "Aromatic",
    title: "Banarasi Langra, tangy and bold.",
    copy: "Green-skinned, fragrant mangoes with a balanced bite.",
    gradient: "linear-gradient(135deg, #0f3f2f 0%, #4d7c0f 48%, #fbbf24 100%)",
  },
  {
    mango: mangoes[4],
    label: "Juicy Giant",
    title: "Banganapalli for big slices.",
    copy: "Large, juicy mangoes with thin skin and clean sweetness.",
    gradient: "linear-gradient(135deg, #134e4a 0%, #16a34a 44%, #fb923c 100%)",
  },
] as const;

const harvestHighlights = [
  "Konkan harvest live",
  "Packed within 12 hours",
  "Hay-ripened batches",
  "Free delivery over Rs. 999",
  "Gift-ready crates",
] as const;

function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-[#f1c766]/70 bg-[#fffaf0] shadow-sm">
      <div className="aspect-square bg-[#f8e7b0]" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-16 rounded-full bg-[#e8cf8b]" />
        <div className="h-4 w-full rounded-full bg-[#e8cf8b]" />
        <div className="h-3 w-20 rounded-full bg-[#e8cf8b]" />
      </div>
    </div>
  );
}

function SectionHeader({ title, action = "See all" }: { title: string; action?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between px-4">
      <h2 className="text-base font-bold text-[#12372f]">{title}</h2>
      <Link to="/categories" className="text-xs font-semibold text-[#c2410c]">
        {action}
      </Link>
    </div>
  );
}

function Home() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [deliveryLocation, setDeliveryLocation] = useState("Set delivery location");
  const [loaded, setLoaded] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const { cartCount, wishlist } = useShop();

  useEffect(() => {
    setUser(getCurrentUser());
    setDeliveryLocation(formatDeliveryLocation(readSavedAddress()));
    const timer = window.setTimeout(() => setLoaded(true), 350);
    const heroTimer = window.setInterval(
      () => setHeroIndex((current) => (current + 1) % heroVarieties.length),
      3600,
    );

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(heroTimer);
    };
  }, []);

  const activeHero = heroVarieties[heroIndex];
  const firstName = user?.name.split(" ")[0] ?? "there";
  const bestsellers = mangoes.filter((m) => m.badge);
  const recommended = mangoes.slice(0, 4);
  const gifting = mangoes.filter((m) => m.category === "gift-box");
  const under500 = mangoes.filter((m) => m.price <= 500);
  const recent = mangoes.slice(1, 3);

  return (
    <AppShell>
      <div className="min-h-screen bg-[linear-gradient(180deg,#fff7df_0%,#f7fbef_42%,#e8f7ee_100%)]">
        <header className="sticky top-0 z-30 border-b border-[#f1c766]/70 bg-[#fffaf0]/95 px-4 pt-4 pb-3 text-[#12372f] shadow-sm backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#c2410c]">
                {user ? `Hi, ${firstName}` : "Welcome to Mangoe"}
              </p>
              <Link
                to={user ? "/account" : "/login"}
                search={user ? { panel: "addresses" } : undefined}
                className="mt-0.5 flex max-w-full items-center gap-1 text-left text-sm font-bold text-[#12372f]"
                aria-label="Set delivery address"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0f766e]" />
                <span className="truncate">{deliveryLocation}</span>
                <ChevronRight className="h-3 w-3 shrink-0" />
              </Link>
            </div>
            <Link
              to={user ? "/account" : "/login"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#12372f] text-[#fff7df] shadow-md shadow-emerald-950/15"
              aria-label={user ? "Account" : "Login"}
            >
              {user ? <Bell className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
            </Link>
          </div>

          <Link
            to="/categories"
            search={{ q: "", category: "all" }}
            className="mt-3 flex items-center gap-2 rounded-2xl border border-[#f1c766] bg-white/90 px-4 py-3 text-sm font-medium text-[#7c5a22] shadow-sm"
          >
            <Search className="h-4 w-4" />
            Search Alphonso, gift box, Kesar...
          </Link>
        </header>

        <section className="px-4 pt-4">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            className="relative min-h-[286px] overflow-hidden rounded-3xl bg-[#12372f] p-5 text-white shadow-xl shadow-[#12372f]/25 ring-1 ring-white/30"
            style={{
              background: activeHero.gradient,
            }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(255,255,255,.22)_34%,transparent_66%)] opacity-70" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeHero.mango.id}
                initial={{ x: 38, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -38, opacity: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="relative z-10 flex min-h-[246px] flex-col justify-between"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_128px] items-center gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">
                      <Sparkles className="h-3 w-3" /> {activeHero.label}
                    </span>
                    <h1 className="mt-2 text-2xl font-bold leading-tight">{activeHero.title}</h1>
                    <p className="mt-2 text-xs leading-relaxed text-white/90">{activeHero.copy}</p>
                  </div>

                  <motion.img
                    initial={false}
                    animate={{ y: [0, -7, 0], rotate: [0, 1.5, 0], scale: [1, 1.04, 1] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    src={activeHero.mango.image}
                    alt={activeHero.mango.name}
                    width={400}
                    height={400}
                    className="h-36 w-36 object-contain drop-shadow-[0_18px_28px_rgba(18,55,47,0.35)]"
                  />
                </div>

                <div className="mt-5 rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-md">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">{activeHero.mango.name}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/85">
                        {activeHero.mango.tagline}. {activeHero.copy}
                      </p>
                    </div>
                    <Link
                      to="/product/$slug"
                      params={{ slug: activeHero.mango.slug }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff7df] px-4 py-2 text-xs font-bold text-[#0f513f] shadow-lg"
                    >
                      Shop now <ChevronRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="absolute inset-x-5 bottom-2 z-20 flex justify-center gap-1.5">
              {heroVarieties.map(({ mango }, index) => (
                <button
                  key={mango.id}
                  type="button"
                  onClick={() => setHeroIndex(index)}
                  className={`h-1.5 rounded-full transition-all ${
                    index === heroIndex ? "w-6 bg-white" : "w-1.5 bg-white/45"
                  }`}
                  aria-label={`Show ${mango.name}`}
                />
              ))}
            </div>
          </motion.div>
        </section>

        <section className="mt-3 px-4">
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0]/90 p-2 text-[#12372f] shadow-sm">
            <motion.div whileTap={{ scale: 0.96 }} className="text-center">
              <p className="text-sm font-extrabold text-[#0f766e]">4.9</p>
              <p className="text-[10px] text-[#7c5a22]">rating</p>
            </motion.div>
            <motion.div
              whileTap={{ scale: 0.96 }}
              className="border-x border-[#f1c766]/70 text-center"
            >
              <p className="text-sm font-extrabold text-[#c2410c]">12k+</p>
              <p className="text-[10px] text-[#7c5a22]">customers</p>
            </motion.div>
            <motion.div whileTap={{ scale: 0.96 }} className="text-center">
              <p className="text-sm font-extrabold text-[#a16207]">24h</p>
              <p className="text-[10px] text-[#7c5a22]">delivery</p>
            </motion.div>
          </div>
        </section>

        <section className="mt-3 px-4">
          <div className="overflow-hidden rounded-2xl border border-[#f1c766] bg-[#12372f] py-2 shadow-sm">
            <motion.div
              initial={false}
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className="flex w-max gap-2 px-2"
            >
              {[...harvestHighlights, ...harvestHighlights].map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#fff7df] px-3 py-1 text-[11px] font-bold text-[#12372f]"
                >
                  <Sparkles className="h-3 w-3 text-[#d97706]" />
                  {item}
                </span>
              ))}
            </motion.div>
          </div>
        </section>

        {!user && (
          <section className="mt-4 px-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#f1c766] bg-[linear-gradient(135deg,#fffaf0,#e8f7ee)] p-3 text-[#12372f] shadow-sm">
              <div>
                <p className="text-sm font-bold">Login for faster checkout</p>
                <p className="text-[11px] text-[#6b5a32]">Save wishlist and resume carts.</p>
              </div>
              <Link
                to="/login"
                className="rounded-full bg-[#12372f] px-4 py-2 text-xs font-bold text-[#fff7df] shadow-md"
              >
                Login
              </Link>
            </div>
          </section>
        )}

        {user && (
          <section className="mt-4 grid grid-cols-2 gap-3 px-4">
            <Link
              to="/wishlist"
              className="rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] p-3 text-[#12372f] shadow-sm"
            >
              <p className="text-lg font-extrabold">{wishlist.length}</p>
              <p className="text-xs text-[#7c5a22]">saved mangoes</p>
            </Link>
            <Link
              to="/cart"
              className="rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] p-3 text-[#12372f] shadow-sm"
            >
              <p className="text-lg font-extrabold">{cartCount}</p>
              <p className="text-xs text-[#7c5a22]">items in cart</p>
            </Link>
          </section>
        )}

        <section className="mt-4 grid grid-cols-4 gap-2 px-4">
          {[
            { Icon: Truck, t: "Overnight" },
            { Icon: Leaf, t: "Ripened" },
            { Icon: ShieldCheck, t: "Fresh" },
            { Icon: Gift, t: "Gifting" },
          ].map(({ Icon, t }) => (
            <motion.div
              key={t}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              className="flex flex-col items-center gap-1 rounded-2xl border border-[#f1c766]/70 bg-white/85 p-3 text-center text-[#12372f] shadow-sm"
            >
              <Icon className="h-4 w-4 text-[#0f766e]" />
              <span className="text-[10px] font-medium text-[#7c5a22]">{t}</span>
            </motion.div>
          ))}
        </section>

        <section className="mt-6">
          <SectionHeader title="Shop by variety" />
          <div className="flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((c) => (
              <Link
                key={c.id}
                to="/categories"
                search={{ category: c.id, q: "" }}
                className="w-24 shrink-0"
              >
                <motion.div
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.96 }}
                  className="group overflow-hidden rounded-2xl border border-[#f1c766]/70 bg-[#fffaf0] text-[#12372f] shadow-sm"
                >
                  <div className={`relative aspect-square bg-gradient-to-br ${c.tint}`}>
                    <img
                      src={categoryImages[c.id]}
                      alt={c.name}
                      className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="px-2 py-2 text-center text-[11px] font-bold text-[#12372f]">
                    {c.name}
                  </p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-5 px-4">
          <div className="grid grid-cols-[1.2fr_0.8fr] gap-3">
            {promoSlides.map((slide) => (
              <Link key={slide.slug} to={slide.to} params={{ slug: slide.slug }} className="block">
                <motion.div
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-full rounded-2xl border border-[#f1c766]/80 bg-[linear-gradient(135deg,#fffaf0,#fff1b8)] p-4 text-[#12372f] shadow-sm transition-shadow hover:shadow-md"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#c2410c]">
                    {slide.label}
                  </p>
                  <h3 className="mt-1 text-sm font-extrabold leading-tight">{slide.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#6b5a32]">{slide.copy}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-6 px-4">
          <div className="rounded-3xl border border-[#f1c766]/80 bg-[linear-gradient(145deg,#fffaf0_0%,#fff0b9_52%,#e8f7ee_100%)] p-4 text-[#12372f] shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#12372f] text-[#fff7df]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold">Picked for you</h2>
                <p className="text-[11px] text-[#6b5a32]">Based on season and best value</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {loaded
                ? recommended.map((m) => <MangoCard key={m.id} mango={m} />)
                : Array.from({ length: 4 }).map((_, index) => <ProductSkeleton key={index} />)}
            </div>
          </div>
        </section>

        {user && (
          <section className="mt-6">
            <SectionHeader title="Recently viewed" action="Browse" />
            <div className="grid grid-cols-2 gap-3 px-4">
              {recent.map((m) => (
                <MangoCard key={m.id} mango={m} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-6">
          <SectionHeader title="Best for gifting" />
          <div className="grid grid-cols-2 gap-3 px-4">
            {gifting.map((m) => (
              <MangoCard key={m.id} mango={m} />
            ))}
            {bestsellers.slice(0, 1).map((m) => (
              <MangoCard key={m.id} mango={m} />
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Under ₹500" />
          <div className="grid grid-cols-2 gap-3 px-4">
            {under500.map((m) => (
              <MangoCard key={m.id} mango={m} />
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Bestsellers this week" action="Explore" />
          <div className="grid grid-cols-2 gap-3 px-4">
            {bestsellers.map((m) => (
              <MangoCard key={m.id} mango={m} />
            ))}
          </div>
        </section>

        <section className="mt-8 px-4">
          <div className="rounded-3xl border border-[#12372f]/15 bg-[#12372f] p-4 text-[#fff7df] shadow-lg shadow-[#12372f]/15">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-[#fbbf24] text-[#fbbf24]" />
              <p className="text-sm font-bold">Loved by mango lovers</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#fef3c7]">
              "Perfectly ripe Alphonso, packed well and delivered before dinner. The gift box looked
              premium."
            </p>
            <p className="mt-2 text-xs font-bold text-white">Priya S. - Mumbai</p>
          </div>
        </section>

        <p className="mt-8 px-4 text-center text-[11px] text-[#7c5a22]">Made with care in India</p>
      </div>
    </AppShell>
  );
}
