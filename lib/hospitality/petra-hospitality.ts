import type { LocalizedText } from "@/lib/i18n/translations";

export type HotelSortMode = "rating" | "proximity";

export type PetraHotel = {
  id: string;
  name: LocalizedText;
  /** Verified rating out of 10 (Booking.com). */
  rating: number;
  ratingSource: string;
  /** Indicative nightly USD price range sourced from Booking.com / Kayak / Expedia. */
  minPriceUsd: number;
  maxPriceUsd: number;
  priceSource: string;
  /** Approximate distance in meters from Petra Visitor Center / main gate. */
  distanceMeters: number;
  distanceLabel: LocalizedText;
  googleMapsQuery: string;
};

export type PetraRestaurant = {
  id: string;
  name: LocalizedText;
  /** Verified rating out of 5 (Google / TripAdvisor). */
  rating: number;
  ratingSource: string;
  cuisine: LocalizedText;
  googleMapsQuery: string;
};

/**
 * Only Petra & Wadi Musa hotels with verified online guest ratings AND real
 * published nightly price ranges (Booking.com / Kayak / Expedia, indicative
 * ranges that fluctuate by season and taxes).
 */
export const PETRA_HOTELS: readonly PetraHotel[] = [
  {
    id: "petra-guest-house",
    name: {
      en: "Petra Guest House Hotel",
      ar: "فندق بترا غيست هاوس",
      fr: "Petra Guest House Hotel",
    },
    rating: 9.5,
    ratingSource: "Booking.com",
    minPriceUsd: 130,
    maxPriceUsd: 230,
    priceSource: "Booking.com / Kayak",
    distanceMeters: 20,
    distanceLabel: {
      en: "At Petra Gate · ~1 min walk",
      ar: "عند بوابة البترا مباشرة · ~دقيقة مشي",
      fr: "À la porte de Pétra · ~1 min à pied",
    },
    googleMapsQuery: "Petra Guest House Hotel, Wadi Musa, Jordan",
  },
  {
    id: "movenpick-resort-petra",
    name: {
      en: "Mövenpick Resort Petra",
      ar: "منتجع موفنبيك البترا",
      fr: "Mövenpick Resort Petra",
    },
    rating: 9.0,
    ratingSource: "Booking.com",
    minPriceUsd: 150,
    maxPriceUsd: 300,
    priceSource: "Booking.com / Momondo",
    distanceMeters: 50,
    distanceLabel: {
      en: "Opposite Visitor Center · ~50 m (~1 min walk)",
      ar: "مقابل مركز الزوار · ~50 م (~دقيقة مشي)",
      fr: "Face au centre des visiteurs · ~50 m",
    },
    googleMapsQuery: "Mövenpick Resort Petra, Wadi Musa, Jordan",
  },
  {
    id: "petra-moon-hotel",
    name: {
      en: "Petra Moon Hotel",
      ar: "فندق قمر البترا (بترا مون)",
      fr: "Petra Moon Hotel",
    },
    rating: 9.5,
    ratingSource: "Booking.com",
    minPriceUsd: 70,
    maxPriceUsd: 130,
    priceSource: "Booking.com / Kayak",
    distanceMeters: 100,
    distanceLabel: {
      en: "~100 m · 2 min walk",
      ar: "~100 م · دقيقتان مشي",
      fr: "~100 m · 2 min à pied",
    },
    googleMapsQuery: "Petra Moon Hotel, Wadi Musa, Jordan",
  },
  {
    id: "petra-moon-luxury",
    name: {
      en: "Petra Moon Luxury Hotel",
      ar: "فندق قمر البترا الفاخر",
      fr: "Petra Moon Luxury Hotel",
    },
    rating: 9.0,
    ratingSource: "Booking.com",
    minPriceUsd: 70,
    maxPriceUsd: 120,
    priceSource: "Booking.com / Trip.com",
    distanceMeters: 100,
    distanceLabel: {
      en: "~100 m · 2 min walk",
      ar: "~100 م · دقيقتان مشي",
      fr: "~100 m · 2 min à pied",
    },
    googleMapsQuery: "Petra Moon Luxury Hotel, Wadi Musa, Jordan",
  },
  {
    id: "edom-hotel",
    name: {
      en: "Edom Hotel",
      ar: "فندق إدوم",
      fr: "Edom Hotel",
    },
    rating: 8.8,
    ratingSource: "Booking.com",
    minPriceUsd: 50,
    maxPriceUsd: 80,
    priceSource: "Booking.com / Kayak",
    distanceMeters: 200,
    distanceLabel: {
      en: "~200 m · 2–3 min walk",
      ar: "~200 م · 2–3 دقائق مشي",
      fr: "~200 m · 2–3 min à pied",
    },
    googleMapsQuery: "Edom Hotel, Wadi Musa, Jordan",
  },
  {
    id: "petra-boutique-hotel",
    name: {
      en: "Petra Boutique Hotel",
      ar: "فندق بترا بوتيك",
      fr: "Petra Boutique Hotel",
    },
    rating: 9.4,
    ratingSource: "Booking.com",
    minPriceUsd: 80,
    maxPriceUsd: 150,
    priceSource: "Booking.com",
    distanceMeters: 350,
    distanceLabel: {
      en: "~350 m · 4 min walk",
      ar: "~350 م · 4 دقائق مشي",
      fr: "~350 m · 4 min à pied",
    },
    googleMapsQuery: "Petra Boutique Hotel, Wadi Musa, Jordan",
  },
  {
    id: "h-luxury-hotel",
    name: {
      en: "H Luxury Hotel",
      ar: "فندق إتش لكسشري",
      fr: "H Luxury Hotel",
    },
    rating: 9.0,
    ratingSource: "Booking.com",
    minPriceUsd: 95,
    maxPriceUsd: 130,
    priceSource: "Booking.com",
    distanceMeters: 400,
    distanceLabel: {
      en: "~400 m · 5 min walk",
      ar: "~400 م · 5 دقائق مشي",
      fr: "~400 m · 5 min à pied",
    },
    googleMapsQuery: "H Luxury Hotel, Wadi Musa, Jordan",
  },
  {
    id: "la-maison-hotel",
    name: {
      en: "La Maison Hotel Petra",
      ar: "فندق لا ميزون البترا",
      fr: "La Maison Hotel Petra",
    },
    rating: 8.9,
    ratingSource: "Booking.com",
    minPriceUsd: 50,
    maxPriceUsd: 90,
    priceSource: "Booking.com / Kayak",
    distanceMeters: 500,
    distanceLabel: {
      en: "~500 m · 6 min walk",
      ar: "~500 م · 6 دقائق مشي",
      fr: "~500 m · 6 min à pied",
    },
    googleMapsQuery: "La Maison Hotel Petra, Wadi Musa, Jordan",
  },
  {
    id: "petra-canyon-hotel",
    name: {
      en: "Petra Canyon Hotel",
      ar: "فندق بترا كانيون",
      fr: "Petra Canyon Hotel",
    },
    rating: 9.7,
    ratingSource: "Booking.com",
    minPriceUsd: 55,
    maxPriceUsd: 85,
    priceSource: "Booking.com / Expedia",
    distanceMeters: 2000,
    distanceLabel: {
      en: "~2 km · 4 min drive",
      ar: "~2 كم · 4 دقائق بالسيارة",
      fr: "~2 km · 4 min en voiture",
    },
    googleMapsQuery: "Petra Canyon Hotel, Wadi Musa, Jordan",
  },
  {
    id: "old-village-resort",
    name: {
      en: "The Old Village Hotel & Resort",
      ar: "فندق ومنتجع القرية القديمة",
      fr: "The Old Village Hotel & Resort",
    },
    rating: 9.3,
    ratingSource: "Booking.com",
    minPriceUsd: 85,
    maxPriceUsd: 130,
    priceSource: "Booking.com / Agoda",
    distanceMeters: 7000,
    distanceLabel: {
      en: "~7 km · 10 min drive",
      ar: "~7 كم · 10 دقائق بالسيارة",
      fr: "~7 km · 10 min en voiture",
    },
    googleMapsQuery: "The Old Village Hotel & Resort, Wadi Musa, Jordan",
  },
  {
    id: "petra-marriott-hotel",
    name: {
      en: "Petra Marriott Hotel",
      ar: "فندق ماريوت البترا",
      fr: "Petra Marriott Hotel",
    },
    rating: 8.9,
    ratingSource: "Booking.com",
    minPriceUsd: 115,
    maxPriceUsd: 160,
    priceSource: "Booking.com",
    distanceMeters: 8000,
    distanceLabel: {
      en: "~8 km · 12 min drive",
      ar: "~8 كم · 12 دقيقة بالسيارة",
      fr: "~8 km · 12 min en voiture",
    },
    googleMapsQuery: "Petra Marriott Hotel, Wadi Musa, Jordan",
  },
  {
    id: "petra-bubble-luxotel",
    name: {
      en: "Petra Bubble Luxotel",
      ar: "بترا بابل لوكسوتيل",
      fr: "Petra Bubble Luxotel",
    },
    rating: 8.5,
    ratingSource: "Booking.com",
    minPriceUsd: 150,
    maxPriceUsd: 300,
    priceSource: "Booking.com / Expedia",
    distanceMeters: 9500,
    distanceLabel: {
      en: "~9.5 km · near Little Petra",
      ar: "~9.5 كم · قرب البترا الصغيرة",
      fr: "~9,5 km · près de Petite Pétra",
    },
    googleMapsQuery: "Petra Bubble Luxotel, Little Petra, Jordan",
  },
];

/**
 * Verified restaurants in and around Petra (Wadi Musa), ordered by rating.
 * Displays ONLY rating, cuisine type, and exact Google Maps link per requirements.
 */
export const PETRA_RESTAURANTS: readonly PetraRestaurant[] = [
  {
    id: "zawaya-restaurant",
    name: {
      en: "Zawaya Restaurant & Cafe",
      ar: "مطعم وكافيه زوايا",
      fr: "Zawaya Restaurant & Cafe",
    },
    rating: 4.8,
    ratingSource: "Google / TripAdvisor",
    cuisine: {
      en: "Arabic & Jordanian Home-Style (Maqluba, Kebabs, Sawany)",
      ar: "مأكولات عربية وأردنية بيتية (مقلوبة، كباب، صواني)",
      fr: "Cuisine arabe & jordanienne maison (Maqlouba, kebabs, sawany)",
    },
    googleMapsQuery: "Zawaya Restaurant & Cafe, Wadi Musa, Jordan",
  },
  {
    id: "al-wadi-restaurant",
    name: {
      en: "Al-Wadi Restaurant",
      ar: "مطعم الوادي",
      fr: "Restaurant Al-Wadi",
    },
    rating: 4.8,
    ratingSource: "Google",
    cuisine: {
      en: "Jordanian & Middle Eastern Grill / Shawarma",
      ar: "مشاوي أردنية وشرقية وشاورما",
      fr: "Grillades jordaniennes, cuisine levantine & shawarma",
    },
    googleMapsQuery: "Al-Wadi Restaurant, Wadi Musa, Petra, Jordan",
  },
  {
    id: "beit-al-barakah-wadi-musa",
    name: {
      en: "Beit Al-Barakah Restaurant",
      ar: "مطعم بيت البركة",
      fr: "Restaurant Beit Al-Barakah",
    },
    rating: 4.8,
    ratingSource: "Google / Trip.com",
    cuisine: {
      en: "Traditional Jordanian (Mansaf, Maqluba, Lamb Chops & Mezze)",
      ar: "أطباق أردنية تقليدية (منسف، مقلوبة، ريش غنم ومقبلات)",
      fr: "Cuisine jordanienne traditionnelle (Mansaf, Maqlouba, côtelettes d'agneau & mezzés)",
    },
    googleMapsQuery: "Beit Al-Barakah Restaurant, Wadi Musa, Jordan",
  },
  {
    id: "my-moms-recipe",
    name: {
      en: "My Mom's Recipe Restaurant",
      ar: "مطعم وصفة أمي",
      fr: "My Mom's Recipe Restaurant",
    },
    rating: 4.6,
    ratingSource: "Google / TripAdvisor",
    cuisine: {
      en: "Authentic Jordanian & Middle Eastern (Mansaf, Musakhan & Mezze)",
      ar: "مأكولات أردنية وشرقية أصيلة (منسف، مسخّن ومقبلات)",
      fr: "Cuisine jordanienne & orientale authentique (Mansaf, Musakhan & mezzés)",
    },
    googleMapsQuery: "My Mom's Recipe Restaurant, Wadi Musa, Petra, Jordan",
  },
  {
    id: "reem-beladi",
    name: {
      en: "Reem Beladi Restaurant",
      ar: "مطعم ريم بلادي",
      fr: "Restaurant Reem Beladi",
    },
    rating: 4.6,
    ratingSource: "TripAdvisor / Google",
    cuisine: {
      en: "Jordanian, Mediterranean & Mixed Grills",
      ar: "مطبخ أردني ومتوسطي ومشاوي مشكلة",
      fr: "Cuisine jordanienne, méditerranéenne & grillades mixtes",
    },
    googleMapsQuery: "Reem Beladi Restaurant, Wadi Musa, Petra, Jordan",
  },
  {
    id: "red-cave-restaurant",
    name: {
      en: "Red Cave Restaurant",
      ar: "مطعم الكهف الأحمر",
      fr: "Restaurant Red Cave",
    },
    rating: 4.6,
    ratingSource: "Google / Trip.com",
    cuisine: {
      en: "Traditional Jordanian & Bedouin (Mansaf, Maqluba & BBQ)",
      ar: "أطباق أردنية وبدوية تقليدية (منسف، مقلوبة ومشاوي)",
      fr: "Spécialités jordaniennes & bédouines (Mansaf, Maqlouba & BBQ)",
    },
    googleMapsQuery: "Red Cave Restaurant, Wadi Musa, Petra, Jordan",
  },
  {
    id: "petra-kitchen",
    name: {
      en: "The Petra Kitchen",
      ar: "مطبخ البترا",
      fr: "The Petra Kitchen",
    },
    rating: 4.5,
    ratingSource: "TripAdvisor",
    cuisine: {
      en: "Interactive Jordanian Cooking & Traditional Dinner",
      ar: "تجربة طبخ أردني تفاعلية وعشاء تقليدي",
      fr: "Atelier culinaire jordanien interactif & dîner traditionnel",
    },
    googleMapsQuery: "Petra Kitchen, Wadi Musa, Jordan",
  },
  {
    id: "al-qantarah-restaurant",
    name: {
      en: "Al-Qantarah Restaurant",
      ar: "مطعم القنطرة",
      fr: "Restaurant Al-Qantarah",
    },
    rating: 4.4,
    ratingSource: "Google / TripAdvisor",
    cuisine: {
      en: "Jordanian & Middle Eastern Buffet (Taboun Bread & Mansaf)",
      ar: "بوفيه أردني وشرقي (خبز طابون، منسف ومقبلات)",
      fr: "Buffet jordanien & oriental (pain Taboun & Mansaf)",
    },
    googleMapsQuery: "Al-Qantarah Restaurant, Wadi Musa, Petra, Jordan",
  },
  {
    id: "the-cave-bar",
    name: {
      en: "Cave Bar",
      ar: "كيف بار (الكهف النبطي)",
      fr: "Cave Bar",
    },
    rating: 4.3,
    ratingSource: "TripAdvisor",
    cuisine: {
      en: "Grills, Burgers & Light Bites (Historic Nabataean Tomb)",
      ar: "مشاوي، برغر ووجبات خفيفة (داخل كهف نبطي أثري)",
      fr: "Grillades, burgers & en-cas (tombeau nabatéen historique)",
    },
    googleMapsQuery: "The Cave Bar Petra Guest House, Wadi Musa, Jordan",
  },
  {
    id: "al-arabi-restaurant",
    name: {
      en: "Al-Arabi Restaurant",
      ar: "المطعم العربي",
      fr: "Restaurant Al-Arabi",
    },
    rating: 4.1,
    ratingSource: "Google",
    cuisine: {
      en: "Casual Jordanian Street Food (Falafel, Hummus, Shawarma & Grill)",
      ar: "مأكولات شعبية أردنية (فلافل، حمّص، شاورما ومشاوي)",
      fr: "Cuisine de rue jordanienne (falafel, houmous, shawarma & grill)",
    },
    googleMapsQuery: "Al-Arabi Restaurant, Wadi Musa, Jordan",
  },
  {
    id: "the-basin-restaurant",
    name: {
      en: "The Basin Restaurant",
      ar: "مطعم الباسن",
      fr: "The Basin Restaurant",
    },
    rating: 3.9,
    ratingSource: "Google",
    cuisine: {
      en: "Middle Eastern & International Lunch Buffet (Inside Petra Park)",
      ar: "بوفيه غداء شرقي وعالمي (داخل المحمية الأثرية)",
      fr: "Buffet oriental & international (à l'intérieur du site)",
    },
    googleMapsQuery: "The Basin Restaurant, Petra, Jordan",
  },
];

export function buildHospitalityMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function sortPetraHotels(
  hotels: readonly PetraHotel[],
  mode: HotelSortMode,
): PetraHotel[] {
  const copy = [...hotels];
  if (mode === "rating") {
    return copy.sort(
      (a, b) => b.rating - a.rating || a.distanceMeters - b.distanceMeters,
    );
  }
  return copy.sort(
    (a, b) => a.distanceMeters - b.distanceMeters || b.rating - a.rating,
  );
}
