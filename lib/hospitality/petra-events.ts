import type { LocalizedText } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

export type EventAvailabilityStatus = "available" | "unavailable-day" | "seasonal";

export type PetraLandmarkEvent = {
  id: string;
  name: LocalizedText;
  summary: LocalizedText;
  /** Canonical Petra POIs directly associated with this event (empty for regional/seasonal events). */
  linkedPoiIds: readonly POIId[];
  /** JS UTC weekday numbers: 0 = Sun ... 6 = Sat. Null when seasonal / announced per date. */
  scheduleDays: readonly number[] | null;
  scheduleLabel: LocalizedText;
  timeWindow: string | null;
  /** Separate ticket price in JOD when officially published; null when unconfirmed/varies. */
  priceJod: number | null;
  priceNote: LocalizedText;
  status: "verified" | "seasonal";
  source: string;
  googleMapsQuery: string;
};

/**
 * Verified optional events and cultural experiences connected to Petra.
 * All records strictly follow published operator/PDTRA information with
 * zero fabricated dates or prices.
 */
export const PETRA_LANDMARK_EVENTS: readonly PetraLandmarkEvent[] = [
  {
    id: "petra-by-night",
    name: {
      en: "Petra by Night — The New Show",
      ar: "البترا ليلاً — العرض الضوئي الجديد",
      fr: "Pétra de Nuit — Le Nouveau Spectacle",
    },
    summary: {
      en: "Candlelit walk through Al-Siq to Al-Khazneh featuring projection mapping, Nabataean storytelling, and traditional Bedouin music.",
      ar: "جولة مسائية على ضوء الشموع عبر السيق حتى الخزنة تتضمن عرضاً ضوئياً على الواجهة الصخرية وموسيقى بدوية تقليدية.",
      fr: "Marche à la bougie dans le Sîq jusqu'au Khazneh avec mapping vidéo monumental, récits nabatéens et musique bédouine.",
    },
    linkedPoiIds: ["petra-treasury", "petra-siq"],
    scheduleDays: [0, 1, 2, 3, 4], // Sun–Thu
    scheduleLabel: {
      en: "Sun – Thu",
      ar: "الأحد – الخميس",
      fr: "Dim – Jeu",
    },
    timeWindow: "20:30–22:30",
    priceJod: 30,
    priceNote: {
      en: "30 JOD separate evening ticket (under 10 free). Requires a valid daytime Petra ticket or Jordan Pass; sold on-site at the Visitor Center.",
      ar: "تذكرة مسائية منفصلة بقيمة 30 د.أ (مجاناً دون 10 سنوات). تتطلب تذكرة دخول نهارية أو Jordan Pass وتُباع في مركز الزوار.",
      fr: "Billet du soir séparé : 30 JOD (gratuit -10 ans). Exige un billet de jour ou Jordan Pass ; vendu sur place au centre des visiteurs.",
    },
    status: "verified",
    source: "petrabynight.jo · pdtra.gov.jo",
    googleMapsQuery: "Petra Visitor Center, Wadi Musa, Jordan",
  },
  {
    id: "petra-kitchen-evening",
    name: {
      en: "The Petra Kitchen Evening Cooking Experience",
      ar: "أمسية الطبخ الأردني — مطبخ البترا",
      fr: "Atelier culinaire — The Petra Kitchen",
    },
    summary: {
      en: "Interactive evening culinary session preparing authentic Jordanian mezze, soups, and main dishes alongside local chefs.",
      ar: "تجربة طهي تفاعلية مسائية لتحضير المأكولات الأردنية التقليدية والمقبلات برفقة طهاة محليين قرب مدخل البترا.",
      fr: "Atelier de cuisine jordanienne interactif avec des chefs locaux, suivi d'un dîner convivial près de l'entrée de Pétra.",
    },
    linkedPoiIds: ["petra-museum"],
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    scheduleLabel: {
      en: "Nightly (booking recommended)",
      ar: "يومياً مساءً (يُفضّل الحجز مسبقاً)",
      fr: "Chaque soir (réservation conseillée)",
    },
    timeWindow: "19:00–21:30",
    priceJod: null,
    priceNote: {
      en: "Separate evening booking — check current rates directly with The Petra Kitchen.",
      ar: "حجز مسائي منفصل — يُرجى التحقق من السعر الحالي مباشرة عبر مطبخ البترا.",
      fr: "Réservation séparée — vérifiez le tarif actuel directement auprès de The Petra Kitchen.",
    },
    status: "verified",
    source: "petrakitchen.com",
    googleMapsQuery: "Petra Kitchen, Wadi Musa, Jordan",
  },
  {
    id: "little-petra-seasonal-concerts",
    name: {
      en: "PDTRA Seasonal Concerts & Cultural Shows",
      ar: "حفلات وفعاليات البترا الموسمية",
      fr: "Concerts saisonniers & spectacles (PDTRA)",
    },
    summary: {
      en: "Major concerts and cultural performances are hosted by PDTRA in designated zones such as Little Petra / Nabataean Cultural Village to protect the inner monuments.",
      ar: "تُقام الحفلات الكبرى والعروض الثقافية الرسمية في البترا الصغيرة والقرية النبطية الثقافية لحماية المعالم الصخرية داخل المحمية.",
      fr: "Les grands concerts et festivals sont organisés par la PDTRA à Petite Pétra / Village culturel nabatéen pour préserver les monuments.",
    },
    linkedPoiIds: [],
    scheduleDays: null,
    scheduleLabel: {
      en: "Seasonal dates",
      ar: "تواريخ موسمية متغيرة",
      fr: "Dates saisonnières",
    },
    timeWindow: null,
    priceJod: null,
    priceNote: {
      en: "Optional separate tickets announced per event by PDTRA / Visit Petra.",
      ar: "تذاكر اختيارية منفصلة يُعلن عنها لكل فعالية رسمياً عبر سلطة إقليم البترا.",
      fr: "Billets séparés annoncés pour chaque événement via la PDTRA / Visit Petra.",
    },
    status: "seasonal",
    source: "pdtra.gov.jo · visitpetra.jo",
    googleMapsQuery: "Little Petra Siq al-Barid, Jordan",
  },
];

export function isEventAvailableOnDate(
  event: PetraLandmarkEvent,
  isoDate: string,
): EventAvailabilityStatus {
  if (!event.scheduleDays || event.status === "seasonal") {
    return "seasonal";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "seasonal";
  const utcDate = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const weekday = utcDate.getUTCDay();
  return event.scheduleDays.includes(weekday) ? "available" : "unavailable-day";
}

export function getEventsForPoi(poiId: POIId): PetraLandmarkEvent[] {
  return PETRA_LANDMARK_EVENTS.filter((event) => event.linkedPoiIds.includes(poiId));
}

export function buildEventMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
