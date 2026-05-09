import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  Package,
  MapPin,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Sparkles,
  Truck,
  CheckCircle2,
  Crown,
  ShieldCheck,
  Star,
  Gift,
  WalletCards,
  Heart,
  Headphones,
  Navigation,
  X,
  Save,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrentUser, logoutUser, type PublicUser } from "@/lib/auth";
import { useShop } from "@/store/shop";
import mangoBox from "@/assets/mango-box.png";
import alphonso from "@/assets/mango-alphonso.png";
import kesar from "@/assets/mango-kesar.png";

export const Route = createFileRoute("/account")({
  validateSearch: (search: Record<string, unknown>) => ({
    panel: search.panel === "addresses" ? "addresses" : undefined,
  }),
  head: () => ({ meta: [{ title: "My Account - Mangoe" }] }),
  component: Account,
});

const orders = [
  {
    id: "MGO-2026-0142",
    status: "Out for delivery",
    eta: "Today, by 7 PM",
    items: "Ratnagiri Alphonso x 1",
    total: 899,
    step: 2,
  },
  {
    id: "MGO-2026-0118",
    status: "Delivered",
    eta: "May 4",
    items: "Royal Gift Box",
    total: 1899,
    step: 3,
  },
];

const stats = [
  { label: "Orders", value: "12", Icon: Package, tone: "bg-[#e8f7ee] text-[#0f766e]" },
  { label: "Saved", value: "Rs. 840", Icon: WalletCards, tone: "bg-[#fff1b8] text-[#9a5b00]" },
  { label: "Rating", value: "4.9", Icon: Star, tone: "bg-[#fff1e6] text-[#c2410c]" },
] as const;

const quickActions = [
  { Icon: Package, label: "Orders", action: "orders" },
  { Icon: Heart, label: "Wishlist", action: "wishlist" },
  { Icon: CreditCard, label: "Pay", action: "payment" },
  { Icon: Headphones, label: "Support", action: "support" },
] as const;

const links = [
  {
    Icon: MapPin,
    label: "Delivery addresses",
    caption: "Home, Mumbai",
    action: "addresses",
  },
  {
    Icon: Bell,
    label: "Notifications",
    caption: "Order alerts on",
    action: "notifications",
  },
  {
    Icon: ShieldCheck,
    label: "Security",
    caption: "Demo profile protected",
    action: "security",
  },
  {
    Icon: HelpCircle,
    label: "Help center",
    caption: "Fast support",
    action: "support",
  },
] as const;

type AccountPanel = "orders" | "addresses" | "payment" | "notifications" | "security" | "support";

type Address = {
  label: string;
  name: string;
  line: string;
  phone: string;
};

type NotificationPrefs = {
  orderUpdates: boolean;
  offers: boolean;
  harvestDrops: boolean;
};

const defaultAddress: Address = {
  label: "Home",
  name: "",
  line: "",
  phone: "",
};

const defaultNotifications: NotificationPrefs = {
  orderUpdates: true,
  offers: true,
  harvestDrops: false,
};

function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

type ReverseGeocodeResponse = {
  display_name?: string;
  address?: Record<string, string | undefined>;
};

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat?: number;
    lon?: number;
  };
  tags?: Record<string, string | undefined>;
};

type OverpassResponse = {
  elements?: OverpassElement[];
};

type NearbyLandmark = {
  name: string;
  distance: number;
};

function pickAddressPart(
  address: Record<string, string | undefined> | undefined,
  keys: string[],
) {
  return keys.map((key) => address?.[key]).find((value) => value && value.trim());
}

function formatReverseGeocode(result: ReverseGeocodeResponse) {
  const address = result.address;
  const parts = [
    pickAddressPart(address, ["house_number", "building"]),
    pickAddressPart(address, ["road", "neighbourhood", "suburb"]),
    pickAddressPart(address, ["suburb", "neighbourhood", "quarter"]),
    pickAddressPart(address, ["city", "town", "village", "municipality", "county"]),
    pickAddressPart(address, ["state"]),
    pickAddressPart(address, ["postcode"]),
  ].filter(Boolean);

  const uniqueParts = [...new Set(parts)];
  return uniqueParts.length > 0 ? uniqueParts.join(", ") : result.display_name?.trim() ?? "";
}

async function getAddressFromCoordinates(lat: string, lng: string) {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat,
    lon: lng,
    zoom: "18",
    addressdetails: "1",
  });

  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Reverse geocoding failed");
  return formatReverseGeocode((await response.json()) as ReverseGeocodeResponse);
}

function distanceInMeters(fromLat: number, fromLng: number, toLat: number, toLng: number) {
  const earthRadius = 6371000;
  const latDelta = ((toLat - fromLat) * Math.PI) / 180;
  const lngDelta = ((toLng - fromLng) * Math.PI) / 180;
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos((fromLat * Math.PI) / 180) *
      Math.cos((toLat * Math.PI) / 180) *
      Math.sin(lngDelta / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function landmarkLabel(tags: Record<string, string | undefined>) {
  const name = tags.name?.trim();
  if (!name) return "";

  const category =
    tags.amenity ??
    tags.shop ??
    tags.tourism ??
    tags.leisure ??
    tags.office ??
    tags.public_transport ??
    tags.railway ??
    tags.highway;

  return category ? `${name} ${category.replace(/_/g, " ")}` : name;
}

async function getNearbyLandmark(lat: number, lng: number): Promise<NearbyLandmark | null> {
  const query = `
    [out:json][timeout:8];
    (
      node(around:700,${lat},${lng})["name"]["amenity"];
      node(around:700,${lat},${lng})["name"]["shop"];
      node(around:700,${lat},${lng})["name"]["tourism"];
      node(around:700,${lat},${lng})["name"]["leisure"];
      node(around:700,${lat},${lng})["name"]["office"];
      node(around:700,${lat},${lng})["name"]["public_transport"];
      node(around:700,${lat},${lng})["name"]["railway"];
      node(around:700,${lat},${lng})["name"]["highway"="bus_stop"];
      way(around:700,${lat},${lng})["name"]["amenity"];
      way(around:700,${lat},${lng})["name"]["shop"];
      way(around:700,${lat},${lng})["name"]["tourism"];
      way(around:700,${lat},${lng})["name"]["leisure"];
    );
    out center 40;
  `;

  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: query,
  });

  if (!response.ok) throw new Error("Landmark lookup failed");
  const data = (await response.json()) as OverpassResponse;

  const landmarks = (data.elements ?? [])
    .map((element) => {
      const elementLat = element.lat ?? element.center?.lat;
      const elementLng = element.lon ?? element.center?.lon;
      const name = landmarkLabel(element.tags ?? {});
      if (!elementLat || !elementLng || !name) return null;

      return {
        name,
        distance: Math.round(distanceInMeters(lat, lng, elementLat, elementLng)),
      };
    })
    .filter((item): item is NearbyLandmark => Boolean(item))
    .sort((a, b) => a.distance - b.distance);

  return landmarks[0] ?? null;
}

function getPrecisePosition() {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    let bestPosition: GeolocationPosition | null = null;
    let lastError: GeolocationPositionError | null = null;
    let watchId = 0;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      navigator.geolocation.clearWatch(watchId);

      if (bestPosition) {
        resolve(bestPosition);
        return;
      }

      reject(lastError ?? new Error("Unable to read current location."));
    };

    const timeoutId = window.setTimeout(finish, 18000);

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (
          !bestPosition ||
          position.coords.accuracy < bestPosition.coords.accuracy
        ) {
          bestPosition = position;
        }

        if (position.coords.accuracy <= 25) finish();
      },
      (error) => {
        lastError = error;
        if (error.code === error.PERMISSION_DENIED) finish();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 18000,
      },
    );
  });
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: "easeOut" } },
};

function ProductOrbit() {
  return (
    <div className="pointer-events-none absolute right-0 top-9 h-52 w-44 overflow-visible [perspective:900px]">
      <motion.div
        animate={{ rotateY: [-14, 16, -14], rotateX: [4, -7, 4], y: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        <div className="absolute bottom-2 left-7 h-24 w-28 rounded-[50%] bg-[#061b16]/35 blur-xl [transform:rotateX(70deg)_translateZ(-40px)]" />
        <img
          src={mangoBox}
          alt=""
          className="absolute bottom-5 left-5 h-28 w-32 object-contain drop-shadow-2xl [transform:translateZ(48px)_rotate(-5deg)]"
        />
        <motion.img
          src={alphonso}
          alt=""
          animate={{ y: [0, -12, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-0 top-12 h-20 w-20 object-contain drop-shadow-xl [transform:translateZ(88px)]"
        />
        <motion.img
          src={kesar}
          alt=""
          animate={{ y: [0, 10, 0], rotate: [12, -8, 12] }}
          transition={{ duration: 5.3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-2 top-4 h-24 w-24 object-contain drop-shadow-xl [transform:translateZ(64px)]"
        />
        <div className="absolute right-12 top-24 h-4 w-4 rounded-full bg-[#fbbf24] shadow-[0_0_24px_rgba(251,191,36,0.75)] [transform:translateZ(116px)]" />
      </motion.div>
    </div>
  );
}

function MemberCard({ user, initials }: { user: PublicUser; initials: string | undefined }) {
  return (
    <motion.div
      variants={item}
      whileTap={{ scale: 0.985 }}
      className="relative z-10 mt-7 overflow-hidden rounded-[2rem] border border-white/20 bg-[linear-gradient(135deg,rgba(255,250,240,0.2),rgba(255,255,255,0.06))] p-4 text-[#fff7df] shadow-2xl shadow-[#061b16]/30 backdrop-blur-xl [transform-style:preserve-3d]"
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#fbbf24]/20 blur-2xl" />
      <div className="absolute -bottom-16 left-8 h-32 w-32 rounded-full bg-[#e8f7ee]/15 blur-2xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#fbbf24] px-3 py-1 text-[10px] font-black uppercase tracking-wide text-[#12372f]">
            <Crown className="h-3.5 w-3.5" />
            Gold harvest pass
          </div>
          <h1 className="mt-4 max-w-48 text-2xl font-black leading-tight">{user.name}</h1>
          <p className="mt-2 text-xs font-semibold text-[#fef3c7]/85">{user.email}</p>
          <p className="text-xs font-semibold text-[#fef3c7]/85">+91 {user.phone}</p>
        </div>
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-[#fffaf0] text-xl font-black text-[#12372f] shadow-xl ring-2 ring-[#fbbf24]/70">
          {initials || "MG"}
        </div>
      </div>
      <div className="relative mt-6 grid grid-cols-3 gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase text-[#fef3c7]/70">Tier</p>
          <p className="text-sm font-black">Gold</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[#fef3c7]/70">Season</p>
          <p className="text-sm font-black">2026</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[#fef3c7]/70">Perks</p>
          <p className="text-sm font-black">5 active</p>
        </div>
      </div>
    </motion.div>
  );
}

function Account() {
  const nav = useNavigate();
  const search = Route.useSearch();
  const { wishlist, cartCount } = useShop();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [activePanel, setActivePanel] = useState<AccountPanel | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0].id);
  const [address, setAddress] = useState<Address>(defaultAddress);
  const [draftAddress, setDraftAddress] = useState<Address>(defaultAddress);
  const [selectedPayment, setSelectedPayment] = useState<"razorpay" | "cod">("razorpay");
  const [notifications, setNotifications] = useState<NotificationPrefs>(defaultNotifications);
  const [supportMessage, setSupportMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const initials = useMemo(
    () =>
      user?.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    [user],
  );

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    const savedAddress = readLocalJson("mg_account_address", {
      ...defaultAddress,
      name: currentUser?.name ?? "",
      phone: currentUser?.phone ?? "",
    });
    setAddress(savedAddress);
    setDraftAddress(savedAddress);
    setSelectedPayment(readLocalJson("mg_account_payment", "razorpay"));
    setNotifications(readLocalJson("mg_account_notifications", defaultNotifications));
    if (search.panel === "addresses") setActivePanel("addresses");
  }, []);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? orders[0];

  const saveAddress = () => {
    if (!draftAddress.label.trim() || !draftAddress.name.trim() || !draftAddress.line.trim()) {
      toast.error("Add a label, recipient name, and delivery address.");
      return;
    }

    const nextAddress = {
      label: draftAddress.label.trim(),
      name: draftAddress.name.trim(),
      line: draftAddress.line.trim(),
      phone: draftAddress.phone.trim(),
    };
    setAddress(nextAddress);
    setDraftAddress(nextAddress);
    writeLocalJson("mg_account_address", nextAddress);
    toast.success("Delivery address saved");
  };

  const useCurrentLocation = async () => {
    if (!window.isSecureContext) {
      toast.error("Location needs HTTPS. Use manual address on mobile dev, or test after deploy.");
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Location access is not supported on this device.");
      return;
    }

    setLocating(true);
    try {
      const position = await getPrecisePosition();
      const lat = position.coords.latitude.toFixed(6);
      const lng = position.coords.longitude.toFixed(6);
      const numericLat = position.coords.latitude;
      const numericLng = position.coords.longitude;
      const accuracy = Math.round(position.coords.accuracy);
      let line = `Current location: ${lat}, ${lng}`;

      try {
        const resolvedAddress = await getAddressFromCoordinates(lat, lng);
        if (resolvedAddress) line = resolvedAddress;
      } catch {
        toast.warning("Could not read full address. Coordinates were added instead.");
      }

      try {
        const landmark = await getNearbyLandmark(numericLat, numericLng);
        if (landmark) {
          line = `${line}\nNear ${landmark.name} (${landmark.distance} m away)`;
        }
      } catch {
        toast.warning("Could not find a nearby landmark.");
      }

      setDraftAddress((current) => ({
        ...current,
        label: current.label.trim() || "Current location",
        name: current.name.trim() || user?.name || "",
        phone: current.phone.trim() || user?.phone || "",
        line,
      }));

      if (accuracy > 75) {
        toast.warning(`Location added, but GPS accuracy is about ${accuracy} meters.`);
      } else {
        toast.success(`Precise location added. GPS accuracy: about ${accuracy} meters.`);
      }
    } catch (error) {
      const geoError = error as GeolocationPositionError;
      const message =
        geoError.code === geoError.PERMISSION_DENIED
          ? "Location permission was denied. Enable location permission for this site."
          : geoError.code === geoError.TIMEOUT
            ? "Location request timed out. Check GPS and try again."
            : "Location is unavailable on this device or browser.";
      toast.error(message);
    } finally {
      setLocating(false);
    }
  };

  const choosePayment = (method: "razorpay" | "cod") => {
    setSelectedPayment(method);
    writeLocalJson("mg_account_payment", method);
    toast.success(method === "razorpay" ? "Razorpay set as preferred" : "Cash on Delivery set");
  };

  const toggleNotification = (key: keyof NotificationPrefs) => {
    setNotifications((current) => {
      const next = { ...current, [key]: !current[key] };
      writeLocalJson("mg_account_notifications", next);
      return next;
    });
  };

  const submitSupport = () => {
    if (!supportMessage.trim()) {
      toast.error("Write a short support message first.");
      return;
    }
    setSupportMessage("");
    toast.success("Support request saved. We'll respond soon.");
  };

  const openOrder = (id: string) => {
    setSelectedOrderId(id);
    setActivePanel("orders");
  };

  const runQuickAction = (action: (typeof quickActions)[number]["action"]) => {
    if (action === "wishlist") {
      nav({ to: "/wishlist" });
      return;
    }

    if (action === "payment" && cartCount > 0) {
      nav({ to: "/checkout" });
      return;
    }

    setActivePanel(action);
  };

  const signOut = async () => {
    await logoutUser();
    toast.success("Signed out");
    nav({ to: "/login" });
  };

  if (!user) {
    return (
      <AppShell>
        <section className="grid min-h-[calc(100vh-5rem)] place-items-center bg-[radial-gradient(circle_at_50%_0%,#ffe58a_0%,#fff7df_34%,#e8f7ee_100%)] px-5 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="w-full max-w-sm overflow-hidden rounded-[2rem] border border-[#f1c766]/80 bg-white/90 p-6 shadow-2xl shadow-[#12372f]/12"
          >
            <div className="relative mx-auto h-28 w-28">
              <motion.img
                src={alphonso}
                alt=""
                animate={{ y: [0, -8, 0], rotate: [-4, 5, -4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="h-full w-full object-contain drop-shadow-xl"
              />
            </div>
            <h1 className="mt-4 text-2xl font-black text-[#12372f]">Login required</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6b5a32]">
              Login or register to manage orders, addresses, wishlist, and payment options.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                className="rounded-full bg-[#12372f] px-4 py-3 text-sm font-black text-[#fff7df] shadow-lg shadow-[#12372f]/20"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full border border-[#f1c766] bg-[#fffaf0] px-4 py-3 text-sm font-black text-[#12372f]"
              >
                Register
              </Link>
            </div>
          </motion.div>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="min-h-screen overflow-hidden bg-[#071b17] pb-28 text-[#12372f]"
      >
        <header className="relative overflow-hidden px-4 pb-8 pt-6 text-[#fff7df]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,#fbbf24_0%,rgba(251,191,36,0.22)_18%,transparent_36%),linear-gradient(145deg,#071b17_0%,#12372f_52%,#0f766e_100%)]" />
          <div className="absolute left-0 top-0 h-full w-full opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
          <ProductOrbit />

          <motion.div variants={item} className="relative z-10 pr-28">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/15 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-[#fbbf24]">
              <Sparkles className="h-3.5 w-3.5" />
              Premium account
            </p>
            <h2 className="mt-4 max-w-56 text-4xl font-black leading-[0.95] tracking-normal">
              Harvest dashboard
            </h2>
            <p className="mt-3 max-w-48 text-xs font-semibold leading-relaxed text-[#fef3c7]/80">
              Orders, rewards, delivery status, and member perks in one place.
            </p>
          </motion.div>

          <MemberCard user={user} initials={initials} />
        </header>

        <main className="-mt-2 rounded-t-[2rem] bg-[linear-gradient(180deg,#fff7df_0%,#f7fbef_44%,#e8f7ee_100%)] px-4 pt-5">
          <motion.section variants={item} className="grid grid-cols-3 gap-2">
            {stats.map(({ label, value, Icon, tone }) => (
              <motion.div
                key={label}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-3xl border border-[#f1c766]/80 bg-white/95 p-3 text-center shadow-lg shadow-[#12372f]/8"
              >
                <span className={`mx-auto grid h-9 w-9 place-items-center rounded-2xl ${tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-base font-black">{value}</p>
                <p className="text-[10px] font-black uppercase tracking-wide text-[#7c5a22]">
                  {label}
                </p>
              </motion.div>
            ))}
          </motion.section>

          <motion.section variants={item} className="mt-5">
            <div className="rounded-[2rem] border border-[#f1c766]/80 bg-[#fffaf0]/95 p-4 shadow-xl shadow-[#12372f]/8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-[#c2410c]">
                    Active delivery
                  </p>
                  <h3 className="mt-1 text-xl font-black">{orders[0].status}</h3>
                  <p className="mt-1 text-xs font-semibold text-[#6b5a32]">{orders[0].eta}</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => openOrder(orders[0].id)}
                  className="grid h-12 w-12 place-items-center rounded-2xl bg-[#12372f] text-[#fbbf24] shadow-lg shadow-[#12372f]/20"
                  aria-label="Track order"
                >
                  <Navigation className="h-5 w-5" />
                </motion.button>
              </div>

              <div className="relative mt-5 overflow-hidden rounded-3xl bg-[#12372f] p-4 text-[#fff7df]">
                <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(135deg,rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:18px_18px]" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-sm font-black">{orders[0].items}</p>
                    <p className="mt-1 text-[11px] font-semibold text-[#fef3c7]/80">
                      {orders[0].id}
                    </p>
                  </div>
                  <span className="rounded-2xl bg-[#fbbf24] px-3 py-2 text-sm font-black text-[#12372f]">
                    Rs. {orders[0].total}
                  </span>
                </div>
                <div className="relative mt-5 h-20">
                  <div className="absolute left-4 right-4 top-9 h-1 rounded-full bg-[#fff7df]/20" />
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "66%" }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="absolute left-4 top-9 h-1 rounded-full bg-[#fbbf24]"
                  />
                  {["Ordered", "Packed", "Riding", "Home"].map((label, index) => (
                    <div
                      key={label}
                      className="absolute top-0 flex w-14 -translate-x-1/2 flex-col items-center gap-2 text-center"
                      style={{ left: `${12 + index * 25}%` }}
                    >
                      <motion.span
                        animate={
                          index === orders[0].step
                            ? { scale: [1, 1.14, 1], boxShadow: "0 0 22px rgba(251,191,36,0.7)" }
                            : {}
                        }
                        transition={{ duration: 1.8, repeat: Infinity }}
                        className={`grid h-9 w-9 place-items-center rounded-2xl text-[10px] font-black ${
                          index <= orders[0].step
                            ? "bg-[#fbbf24] text-[#12372f]"
                            : "bg-white/15 text-[#fef3c7]"
                        }`}
                      >
                        {index < orders[0].step ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : index === orders[0].step ? (
                          <Truck className="h-4 w-4" />
                        ) : (
                          index + 1
                        )}
                      </motion.span>
                      <span className="text-[9px] font-bold text-[#fef3c7]/80">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section variants={item} className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wide">Quick actions</h3>
              <Sparkles className="h-4 w-4 text-[#c2410c]" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map(({ Icon, label, action }) => (
                <motion.button
                  key={label}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => runQuickAction(action)}
                  className="rounded-3xl border border-[#f1c766]/80 bg-white/95 px-2 py-3 text-center shadow-sm"
                >
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-2xl bg-[#e8f7ee] text-[#0f766e]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="mt-2 block text-[10px] font-black">{label}</span>
                </motion.button>
              ))}
            </div>
          </motion.section>

          <motion.section variants={item} className="mt-5">
            <div className="rounded-[2rem] border border-[#f1c766]/80 bg-white/95 p-4 shadow-lg shadow-[#12372f]/8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-[#c2410c]">
                    Rewards
                  </p>
                  <h3 className="mt-1 text-lg font-black">Rs. 340 to next perk</h3>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#fff1b8] text-[#9a5b00]">
                  <Gift className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#f1c766]/45">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "72%" }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,#0f766e,#fbbf24)]"
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-black text-[#7c5a22]">
                <span>Gold</span>
                <span>Platinum crate</span>
              </div>
            </div>
          </motion.section>

          <motion.section variants={item} className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wide">Past orders</h3>
              <Gift className="h-4 w-4 text-[#c2410c]" />
            </div>
            <ul className="space-y-3">
              {orders.slice(1).map((order) => (
                <motion.li
                  key={order.id}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => openOrder(order.id)}
                  className="flex items-center gap-3 rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0]/95 p-3 shadow-sm"
                >
                  <img src={mangoBox} alt="" className="h-14 w-14 object-contain drop-shadow-md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">{order.items}</p>
                    <p className="mt-1 text-[11px] font-semibold text-[#6b5a32]">
                      {order.id} · {order.eta}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black">Rs. {order.total}</p>
                    <p className="text-[10px] font-black text-[#0f766e]">{order.status}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.section>

          <motion.section variants={item} className="mt-5 grid gap-2">
            {links.map(({ Icon, label, caption, action }, index) => (
              <motion.button
                key={label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setActivePanel(action)}
                className="flex w-full items-center gap-3 rounded-3xl border border-[#f1c766]/80 bg-white/90 p-3.5 text-left shadow-sm transition-colors hover:bg-[#fffaf0]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#12372f] text-[#fbbf24]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black">{label}</span>
                  <span className="block text-[11px] font-semibold text-[#6b5a32]">{caption}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#8a6a31]" />
              </motion.button>
            ))}
          </motion.section>

          {activePanel && (
            <motion.section
              key={activePanel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-[80] flex items-end bg-[#071b17]/55 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm"
              onClick={() => setActivePanel(null)}
            >
              <motion.div
                initial={{ opacity: 0, y: 36, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                onClick={(event) => event.stopPropagation()}
                className="mx-auto max-h-[82vh] w-full max-w-md overflow-hidden rounded-[2rem] border border-[#f1c766]/80 bg-white/95 shadow-2xl shadow-[#071b17]/35"
              >
                <div className="flex items-center justify-between border-b border-[#f1c766]/70 bg-[#fffaf0] px-4 py-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wide text-[#c2410c]">
                  Manage
                </p>
                <h3 className="text-base font-black capitalize">
                  {activePanel === "payment" ? "Payment methods" : activePanel}
                </h3>
              </div>
              <button
                onClick={() => setActivePanel(null)}
                className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#8a6a31] shadow-sm"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

                <div className="max-h-[calc(82vh-4.25rem)] overflow-y-auto">

            {activePanel === "orders" && (
              <div className="p-4">
                <div className="rounded-3xl bg-[#12372f] p-4 text-[#fff7df]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black text-[#fbbf24]">{selectedOrder.id}</p>
                      <h4 className="mt-1 text-lg font-black">{selectedOrder.status}</h4>
                      <p className="mt-1 text-xs font-semibold text-[#fef3c7]/80">
                        {selectedOrder.items} · {selectedOrder.eta}
                      </p>
                    </div>
                    <span className="rounded-2xl bg-[#fbbf24] px-3 py-2 text-sm font-black text-[#12372f]">
                      Rs. {selectedOrder.total}
                    </span>
                  </div>
                  <button
                    onClick={() => toast.success(`Tracking ${selectedOrder.id}`)}
                    className="mt-4 w-full rounded-full bg-[#fff7df] py-2.5 text-sm font-black text-[#12372f]"
                  >
                    Refresh tracking
                  </button>
                </div>
                <div className="mt-3 grid gap-2">
                  {orders.map((order) => (
                    <button
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`rounded-2xl border p-3 text-left ${
                        selectedOrderId === order.id
                          ? "border-[#0f766e] bg-[#e8f7ee]"
                          : "border-[#f1c766]/80 bg-[#fffaf0]"
                      }`}
                    >
                      <p className="text-sm font-black">{order.items}</p>
                      <p className="mt-1 text-[11px] font-semibold text-[#6b5a32]">
                        {order.id} · {order.status}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activePanel === "addresses" && (
              <div className="space-y-3 p-4">
                <div className="rounded-3xl bg-[#e8f7ee] p-3">
                  <p className="text-xs font-black uppercase text-[#0f766e]">Current address</p>
                  {address.line ? (
                    <>
                      <p className="mt-1 text-sm font-black">
                        {address.label} · {address.name || "Customer"}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#526356]">{address.line}</p>
                      {address.phone && (
                        <p className="text-xs font-semibold text-[#526356]">+91 {address.phone}</p>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 text-sm font-black text-[#526356]">
                      No delivery address saved yet.
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  {(["label", "name", "phone"] as const).map((field) => (
                    <input
                      key={field}
                      value={draftAddress[field]}
                      onChange={(event) =>
                        setDraftAddress((current) => ({ ...current, [field]: event.target.value }))
                      }
                      className="rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] px-3 py-2.5 text-sm font-bold outline-none focus:border-[#0f766e]"
                      placeholder={field}
                    />
                  ))}
                  <textarea
                    value={draftAddress.line}
                    onChange={(event) =>
                      setDraftAddress((current) => ({ ...current, line: event.target.value }))
                    }
                    className="min-h-24 rounded-2xl border border-[#f1c766]/80 bg-[#fffaf0] px-3 py-2.5 text-sm font-bold outline-none focus:border-[#0f766e]"
                    placeholder="Full delivery address"
                  />
                  <button
                    type="button"
                    onClick={useCurrentLocation}
                    disabled={locating}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#0f766e]/25 bg-[#e8f7ee] px-3 py-2.5 text-sm font-black text-[#0f766e] transition-colors hover:bg-[#d9f3e5] disabled:opacity-60"
                  >
                    <Navigation className="h-4 w-4" />
                    {locating ? "Getting location..." : "Use current location"}
                  </button>
                </div>
                <button
                  onClick={saveAddress}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#12372f] py-3 text-sm font-black text-[#fff7df]"
                >
                  <Save className="h-4 w-4 text-[#fbbf24]" />
                  Save address
                </button>
              </div>
            )}

            {activePanel === "payment" && (
              <div className="space-y-3 p-4">
                {[
                  {
                    id: "razorpay" as const,
                    title: "Razorpay",
                    caption: "UPI, cards, netbanking, wallets",
                  },
                  { id: "cod" as const, title: "Cash on Delivery", caption: "Pay at doorstep" },
                ].map((method) => (
                  <button
                    key={method.id}
                    onClick={() => choosePayment(method.id)}
                    className={`flex w-full items-center gap-3 rounded-3xl border p-3 text-left ${
                      selectedPayment === method.id
                        ? "border-[#0f766e] bg-[#e8f7ee]"
                        : "border-[#f1c766]/80 bg-[#fffaf0]"
                    }`}
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#12372f] text-[#fbbf24]">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-black">{method.title}</span>
                      <span className="block text-xs font-semibold text-[#6b5a32]">
                        {method.caption}
                      </span>
                    </span>
                    {selectedPayment === method.id && (
                      <CheckCircle2 className="h-5 w-5 text-[#0f766e]" />
                    )}
                  </button>
                ))}
                <button
                  onClick={() => nav({ to: cartCount > 0 ? "/checkout" : "/cart" })}
                  className="w-full rounded-full bg-[#12372f] py-3 text-sm font-black text-[#fff7df]"
                >
                  {cartCount > 0 ? "Pay current cart" : "Go to cart"}
                </button>
              </div>
            )}

            {activePanel === "notifications" && (
              <div className="space-y-3 p-4">
                {[
                  ["orderUpdates", "Order updates", "Delivery and payment alerts"],
                  ["offers", "Offers", "Seasonal deals and coupon alerts"],
                  ["harvestDrops", "Harvest drops", "Early access to limited mango lots"],
                ].map(([key, title, caption]) => (
                  <button
                    key={key}
                    onClick={() => toggleNotification(key as keyof NotificationPrefs)}
                    className="flex w-full items-center justify-between rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] p-3 text-left"
                  >
                    <span>
                      <span className="block text-sm font-black">{title}</span>
                      <span className="block text-xs font-semibold text-[#6b5a32]">{caption}</span>
                    </span>
                    <span
                      className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
                        notifications[key as keyof NotificationPrefs]
                          ? "bg-[#0f766e]"
                          : "bg-[#d8c890]"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white transition-transform ${
                          notifications[key as keyof NotificationPrefs] ? "translate-x-5" : ""
                        }`}
                      />
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activePanel === "security" && (
              <div className="space-y-3 p-4">
                <div className="rounded-3xl bg-[#12372f] p-4 text-[#fff7df]">
                  <ShieldCheck className="h-6 w-6 text-[#fbbf24]" />
                  <h4 className="mt-3 text-lg font-black">Demo account protection</h4>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-[#fef3c7]/85">
                    Profile, address, payment preference, and notification settings are stored in
                    local browser storage for this demo.
                  </p>
                </div>
                <button
                  onClick={() => toast.success("Security check complete")}
                  className="w-full rounded-full bg-[#e8f7ee] py-3 text-sm font-black text-[#0f766e]"
                >
                  Run security check
                </button>
              </div>
            )}

            {activePanel === "support" && (
              <div className="space-y-3 p-4">
                <div className="rounded-3xl bg-[#fff1b8] p-3">
                  <p className="text-sm font-black">Support desk</p>
                  <p className="mt-1 text-xs font-semibold text-[#7c5a22]">
                    Share your order issue or delivery request. This demo saves the request locally.
                  </p>
                </div>
                <textarea
                  value={supportMessage}
                  onChange={(event) => setSupportMessage(event.target.value)}
                  className="min-h-28 w-full rounded-3xl border border-[#f1c766]/80 bg-[#fffaf0] px-3 py-3 text-sm font-bold outline-none focus:border-[#0f766e]"
                  placeholder="Write your support message..."
                />
                <button
                  onClick={submitSupport}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#12372f] py-3 text-sm font-black text-[#fff7df]"
                >
                  <Send className="h-4 w-4 text-[#fbbf24]" />
                  Send request
                </button>
              </div>
            )}
                </div>
              </motion.div>
            </motion.section>
          )}

          <motion.button
            variants={item}
            onClick={signOut}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-3xl border border-[#c2410c]/30 bg-[#fff1e6] p-3.5 text-sm font-black text-[#c2410c] shadow-sm"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </motion.button>

          <p className="pb-3 pt-5 text-center text-[10px] font-semibold text-[#8a6a31]">
            Mangoe v1.0 · Made in India
          </p>
        </main>
      </motion.div>
    </AppShell>
  );
}
