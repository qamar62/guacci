import type { L } from "./site";

// Image IDs are free Unsplash photos used as stand-ins.
// TODO: replace with Guacci's own photos (put them in /public/images and use "/images/xxx.jpg").
export const IMG = {
  chafing: "1555244162-803834f70033",
  spread: "1576842546422-60562b9242ae",
  guests: "1773409414133-9c5d141cb4c5",
  woodTable: "1740047602722-b4993b79e4b7",
  chef: "1763376360111-3597e5877517",
  salads: "1769638913559-c8c6984428fe",
  fruitBuffet: "1783949397986-87d4fbf2fbea",
  floral: "1511795409834-ef04bbd61622",
  boxes: "1672826979217-7156a305acf5",
  miniSandwich: "1633424411431-5eb8d0e96488",
  mingle: "1768508663341-ed48fd1e69d8",
  gourmet: "1763376385238-ba0211a17505",
  dining: "1530023367847-a683933f4172",
  serving: "1687369595840-e96a912586f1",
  grill: "1555939594-58d7cb561ad1",
  hummus: "1697126248475-a537cc5cce28",
  feast: "1661994215679-cde7c2c5c060",
  feast2: "1746274394124-141a1d1c5af3",
  cooked: "1564920090325-d7b8522250ef",
  mezze: "1696950170773-db0bf33ca0ca",
  cheese: "1707079288822-be30b3d1de72",
  cheese2: "1700760933443-84ef4f5feac4",
  cheese3: "1589881133595-a3c085cb731d",
  breakfast: "1517093602195-b40af9688b46",
  bread: "1617806501553-d3a6a3a7b227",
  dates: "1629738601425-494c3d6ba3e2",
  driedFruit: "1537201872643-ff006e1f016f",
  sweets: "1495147466023-ac5c588e2e94",
  bowl: "1620041328526-d0cf044a0739",
  buffetA: "1660120447916-123439b05c40",
  buffetB: "1571162497320-3d7b1636f154",
};

export type CategoryId = "buffets" | "platters" | "breakfast" | "sweets" | "hospitality";

export const categories: { id: CategoryId; name: L; image: string; blurb: L }[] = [
  { id: "buffets", name: { ar: "البوفيهات", en: "Buffets" }, image: IMG.chafing, blurb: { ar: "بوفيهات كاملة بتجهيز وتنسيق", en: "Full buffets, set up & styled" } },
  { id: "platters", name: { ar: "الصواني والأطباق", en: "Platters" }, image: IMG.cheese, blurb: { ar: "أجبان، ساندويتشات، مقبلات", en: "Cheese, sandwiches, mezze" } },
  { id: "breakfast", name: { ar: "الفطور", en: "Breakfast" }, image: IMG.breakfast, blurb: { ar: "بوكسات وبوفيه فطور إماراتي", en: "Boxes & Emirati breakfast" } },
  { id: "sweets", name: { ar: "الحلويات", en: "Sweets" }, image: IMG.sweets, blurb: { ar: "لقيمات، كنافة، محطات حلا", en: "Luqaimat, kunafa, dessert bars" } },
  { id: "hospitality", name: { ar: "الضيافة", en: "Hospitality" }, image: IMG.dates, blurb: { ar: "قهوة عربية، تمر، كرك", en: "Arabic coffee, dates, karak" } },
];

export type Variant = { id: string; label: L; guests: number; price: number };

export type MenuItem = {
  slug: string;
  category: CategoryId;
  name: L;
  short: L;
  description: L;
  image: string;
  gallery: string[];
  /** Base price shown on the card ("from") */
  price: number;
  oldPrice?: number;
  /** e.g. "per guest" / "tray" */
  unit: L;
  badge?: L;
  serves: L;
  variants: Variant[];
  contents?: L[];
  featured?: boolean;
  bestseller?: boolean;
};

const guestsVariants = (perGuest: number, sizes: number[]): Variant[] =>
  sizes.map((g) => ({
    id: `${g}`,
    label: { ar: `${g} شخص`, en: `${g} guests` },
    guests: g,
    // small volume discount for larger events
    price: Math.round(perGuest * g * (g >= 100 ? 0.88 : g >= 50 ? 0.93 : 1)),
  }));

const single = (price: number, guests: number): Variant[] => [
  { id: "std", label: { ar: `يكفي ${guests} شخص`, en: `Serves ${guests}` }, guests, price },
];

export const menu: MenuItem[] = [
  // ───────── Buffets ─────────
  {
    slug: "royal-emirati-buffet",
    category: "buffets",
    name: { ar: "البوفيه الإماراتي الملكي", en: "Royal Emirati Buffet" },
    short: { ar: "مجبوس لحم، ثريد، هريس، وحلا اللقيمات", en: "Lamb machboos, thareed, harees & luqaimat" },
    description: {
      ar: "بوفيهنا الأشهر للعزايم الكبيرة: أطباق إماراتية أصيلة مطبوخة على الطريقة البيتية، تُقدَّم في سخانات فاخرة مع تنسيق كامل للطاولة وزهور طبيعية.",
      en: "Our signature spread for big gatherings: authentic Emirati dishes cooked the home way, served in premium chafing dishes with full table styling and fresh flowers.",
    },
    image: IMG.chafing,
    gallery: [IMG.chafing, IMG.feast, IMG.floral],
    price: 85,
    unit: { ar: "للشخص", en: "per guest" },
    badge: { ar: "الأكثر طلباً", en: "Most loved" },
    serves: { ar: "من ٢٠ شخص", en: "From 20 guests" },
    variants: guestsVariants(85, [20, 30, 50, 100]),
    contents: [
      { ar: "مجبوس لحم غنم", en: "Lamb machboos" },
      { ar: "ثريد دجاج", en: "Chicken thareed" },
      { ar: "هريس بالسمن", en: "Harees with ghee" },
      { ar: "سالونة خضار", en: "Vegetable saloona" },
      { ar: "سلطة عربية وفتوش", en: "Arabic salad & fattoush" },
      { ar: "لقيمات بدبس التمر", en: "Luqaimat with date syrup" },
      { ar: "قهوة عربية وتمر", en: "Arabic coffee & dates" },
    ],
    featured: true,
    bestseller: true,
  },
  {
    slug: "majlis-gathering-buffet",
    category: "buffets",
    name: { ar: "بوفيه العزايم", en: "Majlis Gathering Buffet" },
    short: { ar: "أرز مندي، دجاج مشوي، مقبلات وحلا", en: "Mandi rice, grilled chicken, mezze & dessert" },
    description: {
      ar: "خيار مثالي للعزايم العائلية والمجالس: طبقان رئيسيان، ثلاث مقبلات، سلطتان وحلا، مع السخانات والتنسيق.",
      en: "Perfect for family majlis gatherings: two mains, three mezze, two salads and dessert, with chafing dishes and styling.",
    },
    image: IMG.feast,
    gallery: [IMG.feast, IMG.cooked, IMG.salads],
    price: 65,
    unit: { ar: "للشخص", en: "per guest" },
    serves: { ar: "من ١٥ شخص", en: "From 15 guests" },
    variants: guestsVariants(65, [15, 25, 50, 100]),
    contents: [
      { ar: "مندي دجاج", en: "Chicken mandi" },
      { ar: "مشاوي دجاج", en: "Grilled chicken" },
      { ar: "حمص، متبل، ورق عنب", en: "Hummus, moutabal, vine leaves" },
      { ar: "فتوش وتبولة", en: "Fattoush & tabbouleh" },
      { ar: "أم علي", en: "Umm Ali" },
    ],
    featured: true,
    bestseller: true,
  },
  {
    slug: "grill-buffet",
    category: "buffets",
    name: { ar: "بوفيه المشاوي", en: "Grill Buffet" },
    short: { ar: "تكة لحم، كباب، شيش طاووق مع الخبز", en: "Lamb tikka, kebab, shish tawook & breads" },
    description: {
      ar: "مشاوي طازجة على الفحم تصل ساخنة إلى مجلسك، مع الأرز والصلصات والمقبلات.",
      en: "Fresh charcoal grills delivered hot to your majlis, with rice, sauces and mezze.",
    },
    image: IMG.grill,
    gallery: [IMG.grill, IMG.mezze, IMG.hummus],
    price: 95,
    unit: { ar: "للشخص", en: "per guest" },
    badge: { ar: "جديد", en: "New" },
    serves: { ar: "من ٢٠ شخص", en: "From 20 guests" },
    variants: guestsVariants(95, [20, 30, 50, 100]),
    contents: [
      { ar: "تكة لحم وكباب", en: "Lamb tikka & kebab" },
      { ar: "شيش طاووق", en: "Shish tawook" },
      { ar: "أرز بالزعفران", en: "Saffron rice" },
      { ar: "حمص ومتبل", en: "Hummus & moutabal" },
      { ar: "خبز عربي طازج", en: "Fresh Arabic bread" },
    ],
    featured: true,
  },
  {
    slug: "party-finger-buffet",
    category: "buffets",
    name: { ar: "بوفيه الحفلات", en: "Party Finger Buffet" },
    short: { ar: "ميني ساندويتشات، فطاير، ومحطة حلا", en: "Mini sandwiches, pastries & dessert station" },
    description: {
      ar: "لحفلات أعياد الميلاد والاستقبال والتخرج: لقمات خفيفة أنيقة سهلة التقديم مع تنسيق زهور.",
      en: "For birthdays, receptions and graduations: elegant bite-size food that is easy to serve, with floral styling.",
    },
    image: IMG.gourmet,
    gallery: [IMG.gourmet, IMG.miniSandwich, IMG.chef],
    price: 55,
    unit: { ar: "للشخص", en: "per guest" },
    serves: { ar: "من ٢٠ شخص", en: "From 20 guests" },
    variants: guestsVariants(55, [20, 40, 60, 100]),
    featured: true,
  },
  // ───────── Platters ─────────
  {
    slug: "cheese-platter",
    category: "platters",
    name: { ar: "صينية الأجبان الفاخرة", en: "Luxury Cheese Platter" },
    short: { ar: "تشكيلة أجبان مع فواكه ومكسرات وعسل", en: "Assorted cheeses with fruit, nuts & honey" },
    description: {
      ar: "أجبان مختارة بعناية مع العنب والتين والمكسرات والعسل والمقرمشات، منسقة بلمسة غواتشي.",
      en: "Hand-picked cheeses with grapes, figs, nuts, honey and crackers, styled with the Guacci touch.",
    },
    image: IMG.cheese,
    gallery: [IMG.cheese, IMG.cheese2, IMG.cheese3],
    price: 500,
    unit: { ar: "للصينية", en: "per platter" },
    badge: { ar: "مميز", en: "Signature" },
    serves: { ar: "يكفي ٢٠ شخص", en: "Serves 20" },
    variants: single(500, 20),
    featured: true,
    bestseller: true,
  },
  {
    slug: "mixed-sandwich-tray",
    category: "platters",
    name: { ar: "صينية ساندويتشات مشكلة", en: "Mixed Sandwich Tray" },
    short: { ar: "كرواسون، ميني برجر، وساندويتشات دجاج", en: "Croissants, sliders & chicken sandwiches" },
    description: {
      ar: "تشكيلة ساندويتشات طازجة ومتنوعة تناسب الاجتماعات والضيافة السريعة.",
      en: "A fresh variety of sandwiches for meetings and quick hospitality.",
    },
    image: IMG.miniSandwich,
    gallery: [IMG.miniSandwich, IMG.boxes],
    price: 400,
    unit: { ar: "للصينية", en: "per tray" },
    serves: { ar: "يكفي ١٥ شخص", en: "Serves 15" },
    variants: single(400, 15),
    bestseller: true,
  },
  {
    slug: "mezze-platter",
    category: "platters",
    name: { ar: "صينية المقبلات العربية", en: "Arabic Mezze Platter" },
    short: { ar: "حمص، متبل، محمرة، ورق عنب", en: "Hummus, moutabal, muhammara, vine leaves" },
    description: {
      ar: "مقبلات شامية وخليجية مع خبز طازج وزيت زيتون بكر.",
      en: "Levantine and Gulf mezze with fresh bread and extra-virgin olive oil.",
    },
    image: IMG.hummus,
    gallery: [IMG.hummus, IMG.mezze],
    price: 320,
    unit: { ar: "للصينية", en: "per platter" },
    serves: { ar: "يكفي ١٥ شخص", en: "Serves 15" },
    variants: single(320, 15),
  },
  {
    slug: "fruit-platter",
    category: "platters",
    name: { ar: "صينية الفواكه الموسمية", en: "Seasonal Fruit Platter" },
    short: { ar: "فواكه طازجة مقطعة ومنسقة", en: "Fresh-cut fruit, beautifully arranged" },
    description: {
      ar: "فواكه موسمية مقطعة طازجة يوم المناسبة، بتنسيق ملون يزين الطاولة.",
      en: "Seasonal fruit cut fresh on the day, arranged to brighten your table.",
    },
    image: IMG.fruitBuffet,
    gallery: [IMG.fruitBuffet, IMG.salads],
    price: 350,
    unit: { ar: "للصينية", en: "per platter" },
    serves: { ar: "يكفي ٢٠ شخص", en: "Serves 20" },
    variants: single(350, 20),
  },
  // ───────── Breakfast ─────────
  {
    slug: "emirati-breakfast-buffet",
    category: "breakfast",
    name: { ar: "بوفيه الفطور الإماراتي", en: "Emirati Breakfast Buffet" },
    short: { ar: "بلاليط، خبز رقاق، جباب، بيض ومحلى", en: "Balaleet, regag, chebab, eggs & sweets" },
    description: {
      ar: "فطور إماراتي أصيل للصباحيات والعزايم: بلاليط، جباب بالدبس، خبز رقاق، بيض بالطماط، أجبان وعسل.",
      en: "An authentic Emirati breakfast: balaleet, chebab with date syrup, regag bread, eggs with tomato, cheeses and honey.",
    },
    image: IMG.breakfast,
    gallery: [IMG.breakfast, IMG.bread],
    price: 45,
    unit: { ar: "للشخص", en: "per guest" },
    serves: { ar: "من ١٥ شخص", en: "From 15 guests" },
    variants: guestsVariants(45, [15, 25, 40, 60]),
    featured: true,
    bestseller: true,
  },
  {
    slug: "breakfast-box",
    category: "breakfast",
    name: { ar: "بوكس الفطور", en: "Breakfast Box" },
    short: { ar: "بوكس فردي أنيق للمكاتب والضيوف", en: "Elegant individual box for offices & guests" },
    description: {
      ar: "ميني كرواسون، جبن، زيتون، فواكه، عصير طازج — مغلف بشكل فاخر مع شعار المناسبة عند الطلب.",
      en: "Mini croissant, cheese, olives, fruit, fresh juice — premium packaging, custom event sticker on request.",
    },
    image: IMG.boxes,
    gallery: [IMG.boxes, IMG.breakfast],
    price: 45,
    unit: { ar: "للبوكس", en: "per box" },
    serves: { ar: "أقل طلب ١٠ بوكسات", en: "Min. 10 boxes" },
    variants: [10, 20, 30, 50].map((n) => ({ id: `${n}`, label: { ar: `${n} بوكس`, en: `${n} boxes` }, guests: n, price: n * 45 })),
  },
  // ───────── Sweets ─────────
  {
    slug: "luqaimat-tray",
    category: "sweets",
    name: { ar: "صينية لقيمات", en: "Luqaimat Tray" },
    short: { ar: "٦٠ حبة مع دبس التمر والسمسم", en: "60 pieces with date syrup & sesame" },
    description: {
      ar: "لقيمات ذهبية مقرمشة تُقلى قبل التوصيل مباشرة، مع دبس تمر وسمسم محمص.",
      en: "Golden, crispy luqaimat fried just before delivery, with date syrup and toasted sesame.",
    },
    image: IMG.sweets,
    gallery: [IMG.sweets],
    price: 180,
    unit: { ar: "للصينية", en: "per tray" },
    serves: { ar: "٦٠ حبة", en: "60 pieces" },
    variants: single(180, 20),
  },
  {
    slug: "dessert-station",
    category: "sweets",
    name: { ar: "محطة الحلويات", en: "Dessert Station" },
    short: { ar: "كنافة، أم علي، ميني تشيز كيك وماكرون", en: "Kunafa, Umm Ali, mini cheesecakes & macarons" },
    description: {
      ar: "محطة حلا متكاملة مع ستاندات وزينة، تضيف لمسة فخامة لأي مناسبة.",
      en: "A complete dessert bar with stands and decor that adds luxury to any occasion.",
    },
    image: IMG.gourmet,
    gallery: [IMG.gourmet, IMG.sweets],
    price: 600,
    unit: { ar: "للمحطة", en: "per station" },
    badge: { ar: "فاخر", en: "Luxe" },
    serves: { ar: "يكفي ٢٠ شخص", en: "Serves 20" },
    variants: [
      { id: "20", label: { ar: "٢٠ شخص", en: "20 guests" }, guests: 20, price: 600 },
      { id: "40", label: { ar: "٤٠ شخص", en: "40 guests" }, guests: 40, price: 1100 },
    ],
  },
  // ───────── Hospitality ─────────
  {
    slug: "arabic-coffee-station",
    category: "hospitality",
    name: { ar: "ركن القهوة العربية والتمر", en: "Arabic Coffee & Dates Corner" },
    short: { ar: "قهوجي، دلال، تمر فاخر لمدة ٣ ساعات", en: "Coffee server, dallahs & premium dates, 3 hrs" },
    description: {
      ar: "ضيافة إماراتية أصيلة: قهوة عربية بالهيل والزعفران، تمر خلاص فاخر، مع قهوجي بالزي التقليدي.",
      en: "Authentic Emirati welcome: Arabic coffee with cardamom & saffron, premium khalas dates, and a server in traditional dress.",
    },
    image: IMG.dates,
    gallery: [IMG.dates, IMG.driedFruit],
    price: 450,
    unit: { ar: "للمناسبة", en: "per event" },
    serves: { ar: "حتى ٥٠ ضيف", en: "Up to 50 guests" },
    variants: [
      { id: "3h", label: { ar: "٣ ساعات", en: "3 hours" }, guests: 50, price: 450 },
      { id: "5h", label: { ar: "٥ ساعات", en: "5 hours" }, guests: 80, price: 700 },
    ],
    featured: true,
  },
  {
    slug: "karak-tea-station",
    category: "hospitality",
    name: { ar: "محطة الكرك والشاي", en: "Karak & Tea Station" },
    short: { ar: "كرك، شاي حليب، شاي أحمر مع البسكويت", en: "Karak, milk tea, red tea & biscuits" },
    description: {
      ar: "محطة مشروبات ساخنة مع أكواب أنيقة، مثالية للصباحيات والاجتماعات.",
      en: "A hot-drinks station with elegant cups, ideal for mornings and meetings.",
    },
    image: IMG.bowl,
    gallery: [IMG.bowl],
    price: 300,
    unit: { ar: "للمحطة", en: "per station" },
    serves: { ar: "حتى ٤٠ ضيف", en: "Up to 40 guests" },
    variants: single(300, 40),
  },
];

export const getItem = (slug: string) => menu.find((m) => m.slug === slug);
export const byCategory = (c: CategoryId) => menu.filter((m) => m.category === c);

export const occasions: { id: string; name: L; image: string; text: L }[] = [
  { id: "majlis", name: { ar: "العزايم والمجالس", en: "Majlis gatherings" }, image: IMG.feast2, text: { ar: "كرم الضيافة الإماراتية في بيتك", en: "Emirati generosity at home" } },
  { id: "wedding", name: { ar: "الملكة والأعراس", en: "Engagements & weddings" }, image: IMG.floral, text: { ar: "بوفيهات منسقة بالزهور", en: "Floral-styled spreads" } },
  { id: "birthday", name: { ar: "أعياد الميلاد", en: "Birthdays" }, image: IMG.gourmet, text: { ar: "لقمات أنيقة ومحطة حلا", en: "Elegant bites & dessert bar" } },
  { id: "corporate", name: { ar: "الشركات والاجتماعات", en: "Corporate & meetings" }, image: IMG.boxes, text: { ar: "بوكسات وصواني جاهزة", en: "Boxes & ready trays" } },
  { id: "ramadan", name: { ar: "رمضان والعيد", en: "Ramadan & Eid" }, image: IMG.dates, text: { ar: "فطور، غبقة، وعيدية", en: "Iftar, ghabga & Eid" } },
];
