export type CategoryId =
  | "coffee"
  | "sweets"
  | "beauty"
  | "home"
  | "pantry"
  | "keepsakes";

export type ItemTone = "clay" | "sage" | "gold" | "rose" | "plum" | "sky";

export type CatalogItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: CategoryId;
  points: number;
  emoji: string;
  image: string;
  tone: ItemTone;
  badge?: string;
  origin: string;
};

export type BasketBase = {
  id: string;
  name: string;
  description: string;
  price: number;
  capacity: number;
  emoji: string;
  image: string;
  tone: ItemTone;
  bestFor: string;
};

export type CuratedBasket = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  baseId: string;
  itemIds: string[];
  occasion: string;
  accent: ItemTone;
  image: string;
  seasonal?: boolean;
};

export const CATEGORIES: {
  id: CategoryId;
  name: string;
  blurb: string;
}[] = [
  {
    id: "coffee",
    name: "Coffee & Tea",
    blurb: "Brewed, steeped and grown here",
  },
  {
    id: "sweets",
    name: "Sweet Treats",
    blurb: "Little luxuries for the sweet-toothed",
  },
  {
    id: "beauty",
    name: "Beauty & Care",
    blurb: "Slow-made rituals for everyday care",
  },
  {
    id: "home",
    name: "Home & Living",
    blurb: "Warm touches for their favourite room",
  },
  {
    id: "pantry",
    name: "Local Pantry",
    blurb: "The good stuff from Uganda's harvest",
  },
  {
    id: "keepsakes",
    name: "Cards & Keepsakes",
    blurb: "The finishing touches that say it all",
  },
];

export const ITEMS: CatalogItem[] = [
  {
    id: "rwenzori-coffee",
    name: "Rwenzori Mountain Coffee",
    description: "500g of single-origin arabica, roasted in small batches in Kampala.",
    price: 32000,
    category: "coffee",
    points: 30,
    emoji: "☕",
    image: "/images/items/rwenzori-coffee.jpg",
    tone: "clay",
    badge: "Bestseller",
    origin: "Kasese",
  },
  {
    id: "african-queen-tea",
    name: "African Queen Tea",
    description: "250g of loose-leaf black tea from the tea gardens of Fort Portal.",
    price: 18000,
    category: "coffee",
    points: 15,
    emoji: "🍃",
    image: "/images/items/african-queen-tea.jpg",
    tone: "sage",
    origin: "Fort Portal",
  },
  {
    id: "bujo-honey",
    name: "Bujo Wildflower Honey",
    description: "500g of raw, unfiltered honey collected by beekeepers in Nakasongola.",
    price: 25000,
    category: "pantry",
    points: 20,
    emoji: "🍯",
    image: "/images/items/bujo-honey.jpg",
    tone: "gold",
    badge: "Local favourite",
    origin: "Nakasongola",
  },
  {
    id: "nilotica-shea",
    name: "Nilotica Shea Body Butter",
    description: "200ml of whipped, unrefined shea butter with a whisper of vanilla.",
    price: 28000,
    category: "beauty",
    points: 20,
    emoji: "🧴",
    image: "/images/items/nilotica-shea.jpg",
    tone: "clay",
    origin: "Northern Uganda",
  },
  {
    id: "kampala-candle",
    name: "Kampala Nights Soy Candle",
    description: "Hand-poured soy wax with eucalyptus and vanilla. Around 45 hours of glow.",
    price: 30000,
    category: "home",
    points: 20,
    emoji: "🕯️",
    image: "/images/items/kampala-candle.jpg",
    tone: "plum",
    origin: "Kampala",
  },
  {
    id: "kikoy-towel",
    name: "Kikoy Hand Towel",
    description: "Handwoven cotton in Lake Victoria colours, soft enough for everyday use.",
    price: 35000,
    category: "home",
    points: 25,
    emoji: "🧵",
    image: "/images/items/kikoy-towel.jpg",
    tone: "sky",
    origin: "Jinja",
  },
  {
    id: "chocolate-set",
    name: "Uganda Chocolate Tasting Set",
    description: "Three single-origin bars, from dark and fruity to smooth milk chocolate.",
    price: 22000,
    category: "sweets",
    points: 20,
    emoji: "🍫",
    image: "/images/items/chocolate-set.jpg",
    tone: "clay",
    origin: "Bundibugyo",
  },
  {
    id: "matooke-chips",
    name: "Matooke Chips",
    description: "150g of crisp green-banana chips, lightly salted and very hard to share.",
    price: 10000,
    category: "pantry",
    points: 10,
    emoji: "🍌",
    image: "/images/items/matooke-chips.jpg",
    tone: "gold",
    origin: "Mbarara",
  },
  {
    id: "groundnut-paste",
    name: "Odii Groundnut Paste",
    description: "400g of stone-ground groundnuts, ready for a proper luwombo.",
    price: 15000,
    category: "pantry",
    points: 20,
    emoji: "🥜",
    image: "/images/items/groundnut-paste.jpg",
    tone: "gold",
    origin: "Lira",
  },
  {
    id: "mukisa-mug",
    name: "Mukisa Ceramic Mug",
    description: "A hand-thrown stoneware mug in a soft, speckled glaze. 350ml.",
    price: 25000,
    category: "home",
    points: 35,
    emoji: "🍵",
    image: "/images/items/mukisa-mug.jpg",
    tone: "sky",
    origin: "Entebbe",
  },
  {
    id: "beaded-bowl",
    name: "Woven Catch-All Bowl",
    description: "A small handwoven bowl for keys, rings and other precious things.",
    price: 45000,
    category: "keepsakes",
    points: 35,
    emoji: "🧺",
    image: "/images/items/beaded-bowl.jpg",
    tone: "rose",
    badge: "Handmade",
    origin: "Kampala",
  },
  {
    id: "greeting-card",
    name: "Handwritten Greeting Card",
    description: "A textured card with your gift note written by hand in ink.",
    price: 8000,
    category: "keepsakes",
    points: 5,
    emoji: "💌",
    image: "/images/items/greeting-card.jpg",
    tone: "rose",
    origin: "Kampala",
  },
  {
    id: "flowers-posy",
    name: "Seasonal Flower Posy",
    description: "A small, seasonal posy wrapped in kraft paper. Fresh from local growers.",
    price: 40000,
    category: "keepsakes",
    points: 40,
    emoji: "💐",
    image: "/images/items/flowers-posy.jpg",
    tone: "rose",
    origin: "Kampala",
  },
];

export const BASKET_BASES: BasketBase[] = [
  {
    id: "kiondo-picnic",
    name: "The Little Kiondo",
    description: "A compact woven basket for a thoughtful, not-too-much gift.",
    price: 25000,
    capacity: 90,
    emoji: "🧺",
    image: "/images/baskets/kiondo-picnic.jpg",
    tone: "gold",
    bestFor: "A sweet thank you",
  },
  {
    id: "kiondo-classic",
    name: "The Kiondo Classic",
    description: "Our most-loved size. Roomy enough for a proper little haul.",
    price: 35000,
    capacity: 150,
    emoji: "🧺",
    image: "/images/baskets/kiondo-classic.jpg",
    tone: "clay",
    bestFor: "Birthdays & hellos",
  },
  {
    id: "kiondo-grand",
    name: "The Kiondo Grand",
    description: "A generous woven basket for the moments that deserve more.",
    price: 50000,
    capacity: 230,
    emoji: "🧺",
    image: "/images/baskets/kiondo-grand.jpg",
    tone: "sage",
    bestFor: "New homes & big news",
  },
];

export const CURATED_BASKETS: CuratedBasket[] = [
  {
    id: "kampala-classic",
    name: "The Kampala Classic",
    tagline: "A little taste of home",
    description:
      "Coffee, tea, wildflower honey and a candle — the basket we send when we want someone to feel looked after.",
    baseId: "kiondo-classic",
    itemIds: [
      "rwenzori-coffee",
      "african-queen-tea",
      "bujo-honey",
      "chocolate-set",
      "kampala-candle",
      "greeting-card",
    ],
    occasion: "Thank you",
    accent: "clay",
    image: "/images/baskets/kampala-classic.jpg",
  },
  {
    id: "hello-lovely",
    name: "Hello, Lovely",
    tagline: "Soft things, good light",
    description:
      "Shea butter, a soy candle, chocolate and a posy of flowers. For birthdays, apologies and just because.",
    baseId: "kiondo-classic",
    itemIds: [
      "nilotica-shea",
      "kampala-candle",
      "chocolate-set",
      "flowers-posy",
      "greeting-card",
    ],
    occasion: "Birthday",
    accent: "rose",
    image: "/images/baskets/hello-lovely.jpg",
  },
  {
    id: "thank-you-ssebo",
    name: "Thank You, Ssebo",
    tagline: "For the people who show up",
    description:
      "A proper hamper: coffee, tea, chocolate, honey, matooke chips, a handmade mug and a note of thanks.",
    baseId: "kiondo-grand",
    itemIds: [
      "rwenzori-coffee",
      "african-queen-tea",
      "chocolate-set",
      "matooke-chips",
      "bujo-honey",
      "mukisa-mug",
      "beaded-bowl",
      "greeting-card",
    ],
    occasion: "Thank you",
    accent: "gold",
    image: "/images/baskets/thank-you-ssebo.jpg",
  },
  {
    id: "new-home",
    name: "New Home, New Beginnings",
    tagline: "A warm welcome",
    description:
      "A handmade mug, a woven hand towel, a candle and local honey to make a new place feel like theirs.",
    baseId: "kiondo-grand",
    itemIds: [
      "mukisa-mug",
      "kikoy-towel",
      "kampala-candle",
      "bujo-honey",
      "beaded-bowl",
      "greeting-card",
    ],
    occasion: "New home",
    accent: "sage",
    image: "/images/baskets/new-home.jpg",
  },
  {
    id: "christmas-hamper",
    name: "The Sanyu Christmas Hamper",
    tagline: "A very Kampala Christmas",
    description:
      "Rwenzori coffee, wildflower honey, single-origin chocolate, a hand-poured candle, groundnut paste and matooke chips — packed in our grand kiondo with a handwritten card and gold ribbon.",
    baseId: "kiondo-grand",
    itemIds: [
      "rwenzori-coffee",
      "african-queen-tea",
      "bujo-honey",
      "chocolate-set",
      "kampala-candle",
      "groundnut-paste",
      "matooke-chips",
      "greeting-card",
    ],
    occasion: "Christmas",
    accent: "gold",
    image: "/images/baskets/christmas-hamper.jpg",
    seasonal: true,
  },
];

export const WRAP_FEE = 8000;

export const KAMPALA_AREAS: {
  id: string;
  name: string;
  lat: number;
  lng: number;
  zone: string;
}[] = [
  { id: "kololo", name: "Kololo", lat: 0.333, lng: 32.593, zone: "Central" },
  { id: "nakasero", name: "Nakasero", lat: 0.319, lng: 32.583, zone: "Central" },
  { id: "wandegeya", name: "Wandegeya", lat: 0.335, lng: 32.573, zone: "Central" },
  { id: "makerere", name: "Makerere", lat: 0.33, lng: 32.57, zone: "Central" },
  { id: "mengo", name: "Mengo", lat: 0.303, lng: 32.568, zone: "Central" },
  { id: "rubaga", name: "Rubaga", lat: 0.303, lng: 32.558, zone: "Central" },
  { id: "naguru", name: "Naguru", lat: 0.341, lng: 32.606, zone: "East" },
  { id: "bukoto", name: "Bukoto", lat: 0.344, lng: 32.596, zone: "East" },
  { id: "ntinda", name: "Ntinda", lat: 0.357, lng: 32.614, zone: "East" },
  { id: "kiwatule", name: "Kiwatule", lat: 0.369, lng: 32.625, zone: "East" },
  { id: "najjera", name: "Najjera", lat: 0.381, lng: 32.634, zone: "East" },
  { id: "kira", name: "Kira", lat: 0.397, lng: 32.657, zone: "East" },
  { id: "bugolobi", name: "Bugolobi", lat: 0.312, lng: 32.622, zone: "East" },
  { id: "luzira", name: "Luzira", lat: 0.315, lng: 32.65, zone: "East" },
  { id: "muyenga", name: "Muyenga", lat: 0.297, lng: 32.611, zone: "South" },
  { id: "kabalagala", name: "Kabalagala", lat: 0.298, lng: 32.594, zone: "South" },
  { id: "kansanga", name: "Kansanga", lat: 0.286, lng: 32.601, zone: "South" },
  { id: "munyonyo", name: "Munyonyo", lat: 0.256, lng: 32.624, zone: "South" },
  { id: "bunga", name: "Bunga", lat: 0.29, lng: 32.633, zone: "South" },
];

export const OFFICE = {
  name: "Sanyu Gifts Studio",
  address: "Plot 14 Kimathi Avenue, Kampala",
  lat: 0.3153,
  lng: 32.588,
  hours: "Mon–Sat, 9am–6pm",
  phone: "+256 700 000 000",
  whatsapp: "256700000000",
  email: "hello@sanyu.gifts",
};

export function getItem(id: string): CatalogItem | undefined {
  return ITEMS.find((item) => item.id === id);
}

export function getBase(id: string): BasketBase | undefined {
  return BASKET_BASES.find((base) => base.id === id);
}

export function getCurated(id: string): CuratedBasket | undefined {
  return CURATED_BASKETS.find((basket) => basket.id === id);
}

export function getArea(id: string) {
  return KAMPALA_AREAS.find((area) => area.id === id);
}

export function curatedTotal(basket: CuratedBasket): number {
  const base = getBase(basket.baseId);
  const items = basket.itemIds.reduce(
    (sum, id) => sum + (getItem(id)?.price ?? 0),
    0,
  );
  return (base?.price ?? 0) + items;
}

export function curatedPoints(basket: CuratedBasket): number {
  return basket.itemIds.reduce((sum, id) => sum + (getItem(id)?.points ?? 0), 0);
}
