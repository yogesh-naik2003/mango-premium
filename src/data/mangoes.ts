import alphonso from "@/assets/mango-alphonso.png";
import kesar from "@/assets/mango-kesar.png";
import dasheri from "@/assets/mango-dasheri.png";
import langra from "@/assets/mango-langra.png";
import banganapalli from "@/assets/mango-banganapalli.png";
import box from "@/assets/mango-box.png";

export type Mango = {
  id: string;
  slug: string;
  name: string;
  origin: string;
  tagline: string;
  description: string;
  price: number;
  mrp: number;
  unit: string;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  badge?: string;
  inStock: boolean;
};

export const categories = [
  { id: "premium", name: "Premium", emoji: "👑", tint: "from-mango/30 to-mango-deep/20" },
  { id: "alphonso", name: "Alphonso", emoji: "🥭", tint: "from-mango/40 to-primary/10" },
  { id: "kesar", name: "Kesar", emoji: "🌟", tint: "from-mango-deep/30 to-mango/20" },
  { id: "organic", name: "Organic", emoji: "🌱", tint: "from-primary/30 to-primary-glow/20" },
  { id: "gift-box", name: "Gift Box", emoji: "🎁", tint: "from-mango-deep/40 to-mango/20" },
  { id: "combo", name: "Combos", emoji: "✨", tint: "from-primary-glow/30 to-mango/20" },
];

export const mangoes: Mango[] = [
  {
    id: "1",
    slug: "ratnagiri-alphonso",
    name: "Ratnagiri Alphonso",
    origin: "Ratnagiri, Maharashtra",
    tagline: "King of Mangoes",
    description:
      "Hand-picked from the Konkan coast, our GI-tagged Ratnagiri Alphonso has a saffron-orange flesh, buttery texture, and an unmistakable floral aroma. Naturally ripened with hay, never with chemicals.",
    price: 899,
    mrp: 1299,
    unit: "1 dozen (1.8–2 kg)",
    rating: 4.9,
    reviews: 2148,
    image: alphonso,
    category: "alphonso",
    badge: "Bestseller",
    inStock: true,
  },
  {
    id: "2",
    slug: "gir-kesar",
    name: "Gir Kesar",
    origin: "Junagadh, Gujarat",
    tagline: "Saffron of Mangoes",
    description:
      "Grown in the foothills of Gir, the Kesar is famed for its bright orange pulp and a sweetness that lingers. Perfect for shakes, ice creams or eating chilled.",
    price: 649,
    mrp: 899,
    unit: "1 dozen (2 kg)",
    rating: 4.8,
    reviews: 1532,
    image: kesar,
    category: "kesar",
    badge: "Premium",
    inStock: true,
  },
  {
    id: "3",
    slug: "malihabad-dasheri",
    name: "Malihabad Dasheri",
    origin: "Lucknow, UP",
    tagline: "Honey-sweet classic",
    description:
      "Slender and fiberless with a honey-like sweetness. The Dasheri is North India's most-loved table mango.",
    price: 449,
    mrp: 599,
    unit: "3 kg",
    rating: 4.7,
    reviews: 982,
    image: dasheri,
    category: "premium",
    inStock: true,
  },
  {
    id: "4",
    slug: "banarasi-langra",
    name: "Banarasi Langra",
    origin: "Varanasi, UP",
    tagline: "Tangy & aromatic",
    description:
      "Distinctively green even when ripe, the Langra has a tangy-sweet pulp and an intoxicating fragrance.",
    price: 499,
    mrp: 699,
    unit: "3 kg",
    rating: 4.6,
    reviews: 642,
    image: langra,
    category: "premium",
    inStock: true,
  },
  {
    id: "5",
    slug: "banganapalli",
    name: "Banganapalli",
    origin: "Andhra Pradesh",
    tagline: "The Andhra giant",
    description:
      "A large, oblong mango with thin skin and sparse fiber. Sweet, juicy, and refreshing — a South Indian summer staple.",
    price: 399,
    mrp: 549,
    unit: "3 kg",
    rating: 4.6,
    reviews: 511,
    image: banganapalli,
    category: "premium",
    inStock: true,
  },
  {
    id: "6",
    slug: "royal-gift-box",
    name: "Royal Mango Gift Box",
    origin: "Curated Selection",
    tagline: "Five varieties, one box",
    description:
      "A handcrafted wooden crate with our five finest cultivars — Alphonso, Kesar, Dasheri, Langra and Banganapalli. Includes a personalised note card.",
    price: 1899,
    mrp: 2499,
    unit: "5 kg curated box",
    rating: 5.0,
    reviews: 318,
    image: box,
    category: "gift-box",
    badge: "Limited",
    inStock: true,
  },
];

export const getMango = (slug: string) => mangoes.find((m) => m.slug === slug);
