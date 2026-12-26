import type { VRHotspot } from "@/lib/journey/three/petra-vr-panoramas";
import type { POIId } from "@/lib/journey/types";

export type Locale = "en" | "ar" | "fr";

export const LOCALES: readonly { code: Locale; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "EN" },
  { code: "ar", label: "Arabic", nativeLabel: "عربي" },
  { code: "fr", label: "French", nativeLabel: "FR" },
];

export function isRtl(locale: Locale): boolean {
  return locale === "ar";
}

export type LocalizedText = Record<Locale, string>;

export type PoiI18nEntry = {
  name: LocalizedText;
  voiceStory: LocalizedText;
  facts: {
    height: LocalizedText;
    era: LocalizedText;
    style: LocalizedText;
  };
};

export const UI_STRINGS = {
  // Site navigation
  navHome: { en: "Home", ar: "الرئيسية", fr: "Accueil" },
  navDestinations: { en: "Destinations", ar: "الوجهات", fr: "Destinations" },
  navPlan: { en: "Plan a Journey", ar: "خطط رحلة", fr: "Planifier" },
  navCta: { en: "Plan My Journey", ar: "خطط رحلتي", fr: "Planifier mon voyage" },
  skipToContent: { en: "Skip to content", ar: "تخطّ إلى المحتوى", fr: "Aller au contenu" },
  openMenu: { en: "Open menu", ar: "فتح القائمة", fr: "Ouvrir le menu" },
  siteNavigation: { en: "Site navigation", ar: "التنقل في الموقع", fr: "Navigation du site" },

  // VR Header & Controls
  backToResult: { en: "Journey result", ar: "نتيجة الرحلة", fr: "Résultat du parcours" },
  close3DLabel: { en: "Close 360° VR view and return to your journey result", ar: "إغلاق جولة VR 360° والعودة إلى نتيجة الرحلة", fr: "Fermer la visite VR 360° et revenir au résultat" },
  closeVR: { en: "Close 360° VR", ar: "إغلاق VR 360°", fr: "Fermer la VR 360°" },
  exploreInVR: { en: "Explore in 360° VR", ar: "استكشف بـ VR 360°", fr: "Explorer en VR 360°" },
  kickerVR: { en: "360° VR walkthrough · drag to look around", ar: "جولة واقع افتراضي 360° · اسحب للنظر حولك", fr: "Visite VR 360° · glissez pour regarder" },
  titleVRA: { en: "Stand inside", ar: "قف داخل", fr: "Entrez dans" },
  titleVRB: { en: "Petra.", ar: "البتراء.", fr: "Pétra." },
  visitsSingular: { en: "selected visit", ar: "زيارة مختارة", fr: "visite sélectionnée" },
  visitsPlural: { en: "selected visits", ar: "زيارات مختارة", fr: "visites sélectionnées" },
  fromPrefix: { en: "from", ar: "من", fr: "depuis" },

  // Time of day lighting
  timeDay: { en: "Day", ar: "نهار", fr: "Jour" },
  timeSunset: { en: "Sunset", ar: "غروب", fr: "Coucher" },
  timeNight: { en: "Night", ar: "البتراء ليلاً", fr: "Nuit" },
  lightingGroup: { en: "Lighting atmosphere", ar: "إضاءة المشهد", fr: "Ambiance lumineuse" },

  // Guided Cinematic Auto-Tour
  guidedTourStart: { en: "Guided Tour", ar: "جولة موجهة", fr: "Visite guidée" },
  guidedTourStop: { en: "Stop Tour", ar: "إيقاف الجولة", fr: "Arrêter la visite" },
  guidedTourActive: { en: "Guided Tour · Narrating", ar: "جولة موجهة · جاري السرد", fr: "Visite guidée · Narration" },
  guidedTourComplete: { en: "Tour complete", ar: "اكتملت الجولة", fr: "Visite terminée" },

  // Focus card & CTAs
  stopLabel: { en: "Stop", ar: "محطة", fr: "Étape" },
  insideVR: { en: "Inside · 360° VR", ar: "بالداخل · VR 360°", fr: "À l'intérieur · VR 360°" },
  ofLabel: { en: "of", ar: "من", fr: "sur" },
  entryShort: { en: "Entry", ar: "الدخول", fr: "Entrée" },
  accessTransit: { en: "Access / transit", ar: "مدخل / انتقال", fr: "Accès / transit" },
  endLabel: { en: "End", ar: "النهاية", fr: "Fin" },
  openStreetView: { en: "Open real Google Street View", ar: "افتح Google Street View الحقيقي", fr: "Ouvrir Google Street View" },
  vrPhotosphereNote: { en: "Illustrative 360° VR photosphere · drag to explore", ar: "بانوراما VR 360° توضيحية · اسحب للاستكشاف", fr: "Photosphère VR 360° illustrative · glissez pour explorer" },
  vrFallbackNote: {
    en: "360° panorama pending — explore real Google Street View or continue your VR tour.",
    ar: "بانوراما 360° قيد الإضافة — يمكنك فتح Google Street View الحقيقي أو متابعة الجولة الافتراضية.",
    fr: "Panorama 360° à venir — ouvrez Google Street View ou poursuivez la visite VR.",
  },
  continueVrTour: { en: "Continue VR tour to", ar: "تابع الجولة إلى", fr: "Continuer vers" },

  // Audio & Voice Guide
  listenStory: { en: "Listen to story", ar: "اسمع القصة", fr: "Écouter l'histoire" },
  stopStory: { en: "Stop narration", ar: "إيقاف السرد", fr: "Arrêter le récit" },
  soundOn: { en: "Ambient audio on", ar: "الصوت المحيطي مفعّل", fr: "Son ambiant activé" },
  soundOff: { en: "Ambient audio muted", ar: "الصوت المحيطي مكتوم", fr: "Son ambiant coupé" },
  listenHotspot: { en: "Listen", ar: "استمع", fr: "Écouter" },

  // VR Controls & Mini-Map
  walkTo: { en: "Walk to", ar: "امشِ إلى", fr: "Aller vers" },
  backTo: { en: "Back to", ar: "ارجع إلى", fr: "Retour vers" },
  streetViewShort: { en: "Street View", ar: "ستريت فيو", fr: "Street View" },
  resetView: { en: "Reset View (R)", ar: "إعادة الضبط (R)", fr: "Réinitialiser (R)" },
  fullscreenEnter: { en: "Enter fullscreen", ar: "ملء الشاشة", fr: "Plein écran" },
  fullscreenExit: { en: "Exit fullscreen", ar: "إنهاء ملء الشاشة", fr: "Quitter le plein écran" },
  auto360Start: { en: "Auto-360°", ar: "دوران 360°", fr: "Auto-360°" },
  auto360Pause: { en: "Pause 360°", ar: "إيقاف 360°", fr: "Pause 360°" },
  vrHint: { en: "Drag to look 360° · WASD / D-pad or double-click ground to walk · Scroll to zoom", ar: "اسحب للنظر 360° · WASD أو لوحة الأسهم أو دبل-كليك للمشي · عجلة الماوس للتكبير", fr: "Glissez pour 360° · WASD / pavé ou double-clic pour marcher · Molette pour zoomer" },
  vrLoading: { en: "Entering", ar: "جاري الدخول إلى", fr: "Entrée dans" },
  vrLoadingSuffix: { en: "in 360° VR…", ar: "في وضع VR 360°…", fr: "en VR 360°…" },
  vrError: { en: "360° panorama unavailable for", ar: "بانوراما 360° غير متاحة لمعلم", fr: "Panorama 360° indisponible pour" },
  returnToResult: { en: "Back to journey", ar: "العودة للرحلة", fr: "Retour au parcours" },
  minimapTitle: { en: "Live Route Map", ar: "خريطة المسار", fr: "Carte en direct" },
  minimapToggle: { en: "Toggle route mini-map", ar: "إظهار أو إخفاء خريطة المسار", fr: "Afficher/masquer la mini-carte" },
  minimapNoVr: { en: "Street View only", ar: "ستريت فيو فقط", fr: "Street View seul" },

  // Bottom bar
  previous: { en: "Previous", ar: "السابق", fr: "Précédent" },
  next: { en: "Next", ar: "التالي", fr: "Suivant" },
  journeyNotes: { en: "Journey notes", ar: "ملاحظات الرحلة", fr: "Notes du parcours" },
  conceptDisclosure: {
    en: "Interactive 360° VR walkthrough · order and context — not live photography or turn-by-turn navigation",
    ar: "جولة واقع افتراضي 360° تفاعلية · تعرض الترتيب والسياق — وليست تصويراً مباشراً أو ملاحة ميدانية",
    fr: "Visite VR 360° interactive · ordre et contexte — non une photographie en direct ni un guidage GPS",
  },
  captionVR: { en: "360° VR panorama", ar: "بانوراما VR 360°", fr: "panorama VR 360°" },
  captionPetra: { en: "Petra", ar: "البتراء", fr: "Pétra" },
  languageLabel: { en: "Language", ar: "اللغة", fr: "Langue" },
} as const satisfies Record<string, LocalizedText>;

export type UIStringKey = keyof typeof UI_STRINGS;

export function t(locale: Locale, key: UIStringKey): string {
  return UI_STRINGS[key][locale] ?? UI_STRINGS[key].en;
}

export const PETRA_POI_I18N: Record<POIId, PoiI18nEntry> = {
  "petra-siq": {
    name: { en: "Siq", ar: "السيق", fr: "Le Sîq" },
    facts: {
      height: { en: "1.2 km · 80 m walls", ar: "1.2 كم · جدران 80 م", fr: "1,2 km · parois 80 m" },
      era: { en: "Natural gorge", ar: "صدع طبيعي", fr: "Gorge naturelle" },
      style: { en: "Ceremonial entrance", ar: "المدخل التاريخي", fr: "Entrée cérémonielle" },
    },
    voiceStory: {
      en: "Welcome to the Siq, Petra's dramatic natural entrance carved through towering rose-red sandstone cliffs up to eighty meters high. For centuries, Nabataean caravans followed the ancient stone-paved floor past rock-cut water channels toward the sudden reveal of the Treasury.",
      ar: "أهلاً بك في السيق، المدخل الطبيعي المهيب إلى البتراء بين جدران من الحجر الرملي الوردي يصل ارتفاعها إلى ثمانين متراً. على مر القرون، سارت قوافل الأنباط فوق أرضيته المرصوفة بالحجارة بمحاذاة قنوات المياه المنحوتة بالصخر حتى تنكشف الخزنة فجأة أمام الأنظار.",
      fr: "Bienvenue dans le Sîq, l'entrée naturelle spectaculaire de Pétra creusée dans des falaises de grès rose atteignant quatre-vingts mètres de hauteur. Pendant des siècles, les caravanes nabatéennes suivirent ce sol dallé antique le long des canaux d'eau taillés dans la roche avant l'apparition soudaine du Trésor.",
    },
  },
  "petra-treasury": {
    name: { en: "Treasury", ar: "الخزنة", fr: "Le Trésor (Al-Khazneh)" },
    facts: {
      height: { en: "~39 m high · 25 m wide", ar: "ارتفاع ~39 م · عرض 25 م", fr: "~39 m haut · 25 m large" },
      era: { en: "1st c. CE", ar: "القرن 1 م", fr: "Ier s. apr. J.-C." },
      style: { en: "Rock-cut Corinthian", ar: "نحت صخري كورنثي", fr: "Corinthien rupestre" },
    },
    voiceStory: {
      en: "Before you stands Al-Khazneh, the Treasury, sculpted directly from living sandstone by Nabataean master masons around the first century CE. Notice how the Hellenistic columns and central urn were carved from top to bottom to eliminate errors without scaffolding.",
      ar: "تقف الآن أمام الخزنة، إحدى أروع تحف العمارة النبطية المنحوتة مباشرة في صخر الجبل في القرن الأول الميلادي. تأمّل أعمدتها الكورنثية وجرتها العلوية التي نُحتت من الأعلى إلى الأسفل بدقة هندسية مذهلة.",
      fr: "Devant vous se dresse Al-Khazneh, le Trésor, sculpté directement dans la falaise de grès par les maîtres nabatéens vers le premier siècle de notre ère. Observez ses colonnes corinthiennes et son urne centrale, taillées de haut en bas pour éviter toute erreur.",
    },
  },
  "petra-monastery": {
    name: { en: "Monastery", ar: "الدير", fr: "Le Monastère (Ad-Deir)" },
    facts: {
      height: { en: "~47 × 48 m facade", ar: "واجهة ~47 × 48 م", fr: "Façade ~47 × 48 m" },
      era: { en: "1st–2nd c. CE", ar: "القرن 1–2 م", fr: "Ier–IIe s. apr. J.-C." },
      style: { en: "Nabataean monumental", ar: "نبطي ضخم", fr: "Monumental nabatéen" },
    },
    voiceStory: {
      en: "High atop a mountain plateau after climbing over eight hundred rock-cut steps awaits Ad-Deir, the Monastery. Nearly forty-seven meters wide and forty-eight meters high, it surpasses even the Treasury in sheer monumental scale and opens onto sweeping views of Wadi Araba.",
      ar: "فوق هضبة جبلية شاهقة بعد أكثر من ثمانمئة درجة حجرية، يظهر الدير بعرض يقارب خمسين متراً وارتفاع خمسة وأربعين متراً. إنه أضخم من الخزنة حجماً، ويطل من الأعلى على مشهد بانورامي ساحر لوادي عربة.",
      fr: "Tout en haut d'un plateau montagneux, après plus de huit cents marches taillées dans la roche, s'élève Ad-Deir, le Monastère. Large d'environ quarante-sept mètres et haut de quarante-huit mètres, il dépasse le Trésor par son ampleur et domine la vallée de Wadi Araba.",
    },
  },
  "petra-qasr-al-bint": {
    name: { en: "Qasr al-Bint", ar: "قصر البنت", fr: "Qasr al-Bint" },
    facts: {
      height: { en: "~23 m tall", ar: "ارتفاع ~23 م", fr: "~23 m de haut" },
      era: { en: "Late 1st c. BCE", ar: "أواخر القرن 1 ق.م", fr: "Fin Ier s. av. J.-C." },
      style: { en: "Freestanding temple", ar: "معبد بناء حر", fr: "Temple indépendant" },
    },
    voiceStory: {
      en: "Qasr al-Bint is one of the very few freestanding masonry structures still rising in Petra's ancient basin. Built as a monumental Nabataean sanctuary, its clever wooden seismic beams helped it survive centuries of desert earthquakes.",
      ar: "يُعدّ قصر البنت أحد المعابد القليلة المبنية بالحجارة الحرة وليس بالنحت الصخري في قلب البتراء. استخدم الأنباط عوارض خشبية مرنة داخل جدرانه لتقاوم الزلازل، مما ساعده على الصمود لآلاف السنين.",
      fr: "Qasr al-Bint est l'un des rares monuments bâtis en pierre de taille encore debout au cœur de Pétra. Érigé comme grand sanctuaire nabatéen, son ingénieux chaînage en bois lui permit de résister aux séismes pendant des millénaires.",
    },
  },
  "petra-royal-tombs": {
    name: { en: "Royal Tombs", ar: "المقابر الملكية", fr: "Les Tombes Royales" },
    facts: {
      height: { en: "4 grand cliff facades", ar: "4 واجهات ملكية", fr: "4 grandes façades" },
      era: { en: "1st c. CE", ar: "القرن 1 م", fr: "Ier s. apr. J.-C." },
      style: { en: "Striated rose sandstone", ar: "حجر رملي متموج", fr: "Grès rose rubané" },
    },
    voiceStory: {
      en: "Carved side by side across the eastern cliff face, the Royal Tombs showcase vivid iron-oxide strata in bands of rose, gold, and violet. From the grand vaulted arches of the Urn Tomb, visitors enjoy commanding views across the entire valley floor.",
      ar: "تنتظم المقابر الملكية جنباً إلى جنب على الواجهة الصخرية الشرقية بألوان طبيعية ساحرة من الوردي والذهبي والبنفسجي. ومن شرفة قبر الجرة المقنطرة تمتد إطلالة مهيبة على كامل حوض المدينة الأثرية.",
      fr: "Alignées le long de la falaise orientale, les Tombes Royales révèlent des strates minérales éclatantes mêlant rose, ocre et violet. Depuis la terrasse voûtée de la Tombe de l'Urne, le regard embrasse toute la cité antique.",
    },
  },
  "petra-theatre": {
    name: { en: "Theatre", ar: "المدرج النبطي", fr: "Le Théâtre" },
    facts: {
      height: { en: "~45 seating tiers", ar: "~45 صف مقاعد", fr: "~45 gradins" },
      era: { en: "1st c. CE", ar: "القرن 1 م", fr: "Ier s. apr. J.-C." },
      style: { en: "Rock-cut amphitheatre", ar: "مدرج منحوت بالصخر", fr: "Théâtre rupestre" },
    },
    voiceStory: {
      en: "Petra's amphitheatre was hewn directly from the mountainside with roughly forty-five semicircular seating tiers for thousands of spectators. Remarkable acoustics carried performers' voices sharply across the sandstone gorge.",
      ar: "نُحت المدرج النبطي مباشرة في سفح الجبل ويضم قرابة خمسة وأربعين صفاً من المقاعد تتسع لآلاف المتفرجين. صُمّمت هندسته الصوتية بدقة بحيث يصل صوت المتحدث بوضوح إلى أعلى الصفوف.",
      fr: "Le théâtre de Pétra fut entièrement creusé à flanc de montagne avec environ quarante-cinq gradins semi-circulaires pouvant accueillir des milliers de spectateurs. Son acoustique remarquable porte la voix jusqu'au sommet.",
    },
  },
  "petra-great-temple": {
    name: { en: "Great Temple", ar: "المعبد الكبير", fr: "Le Grand Temple" },
    facts: {
      height: { en: "~7,560 m² complex", ar: "مجمع ~7,560 م²", fr: "Complexe ~7 560 m²" },
      era: { en: "1st c. BCE–CE", ar: "القرن 1 ق.م–1 م", fr: "Ier s. av.–apr. J.-C." },
      style: { en: "Stepped colonnade", ar: "شرفات وأعمدة", fr: "Terrasses à colonnes" },
    },
    voiceStory: {
      en: "South of the Colonnaded Street rises the Great Temple, a vast civic and religious complex spanning stepped terraces and towering fluted columns. Look closely for the famous carved elephant-headed capitals fusing Hellenistic art with desert trade motifs.",
      ar: "جنوب الشارع المعمد يمتد المعبد الكبير على شرفات متدرجة تتوسطها أعمدة شاهقة مهيبة. واشتهر بتيجان أعمدته المزينة برؤوس الأفيال التي تجمع بين الفن الهلنستي وروح التجارة الصحراوية القديمة.",
      fr: "Au sud de la rue à colonnades s'étend le Grand Temple, vaste ensemble civique et sacré étagé sur plusieurs terrasses. On y admire les célèbres chapiteaux ornés de têtes d'éléphants mêlant tradition hellénistique et influences orientales.",
    },
  },
  "petra-high-place-of-sacrifice": {
    name: { en: "High Place of Sacrifice", ar: "المذبح العالي", fr: "Le Haut-Lieu du Sacrifice" },
    facts: {
      height: { en: "~1,055 m ASL", ar: "ارتفاع ~1,055 م", fr: "Altitude ~1 055 m" },
      era: { en: "Nabataean era", ar: "العصر النبطي", fr: "Époque nabatéenne" },
      style: { en: "Open-air altar", ar: "مذبح مكشوف", fr: "Autel à ciel ouvert" },
    },
    voiceStory: {
      en: "Perched atop Jabal al-Madhbah, the High Place of Sacrifice features a rock-cut ceremonial altar, sacred drainage channels, and twin obelisks sculpted from the summit bedrock. From here, Petra's entire sandstone basin unfolds in three hundred and sixty degrees.",
      ar: "على قمة جبل المذبح يتربّع المذبح العالي بمنصته الحجرية وقنواته المقدسة والمسلتين المنحوتتين من صخر القمة. ومن هذا المرتفع تنكشف البتراء كاملةً في مشهد بانورامي لا يُنسى.",
      fr: "Perché au sommet du djebel al-Madhbah, le Haut-Lieu du Sacrifice présente un autel cérémoniel taillé dans le roc et deux obélisques sacrés. De là, l'ensemble du bassin gréseux de Pétra se dévoile à trois cent soixante degrés.",
    },
  },
  "petra-colonnaded-street": {
    name: { en: "Colonnaded Street", ar: "الشارع المعمد", fr: "La Rue à Colonnades" },
    facts: {
      height: { en: "6 m wide avenue", ar: "جادة بعرض 6 م", fr: "Avenue de 6 m" },
      era: { en: "Roman refurbishment", ar: "تجديد روماني", fr: "Époque romaine" },
      style: { en: "Civic boulevard", ar: "شارع تجاري ومدني", fr: "Boulevard civique" },
    },
    voiceStory: {
      en: "The Colonnaded Street formed Petra's bustling civic heart, lined with shops, temples, and monumental stone paving refurbished during the Roman annexation. Ahead stands the triple-arched Temenos Gate marking the sacred threshold toward Qasr al-Bint.",
      ar: "شكّل الشارع المعمد القلب التجاري والمدني النابض للبتراء، تحفّه الأعمدة والأسواق والأرضية الحجرية الملساء التي جُددت في العهد الروماني. وفي نهايته تقف البوابة ذات الأقواس الثلاثة التي تقود نحو قصر البنت.",
      fr: "La rue à colonnades constituait l'artère commerçante animée de Pétra, bordée de boutiques et de portiques restaurés à l'époque romaine. Au bout se dresse la porte monumentale à triple arche ouvrant sur Qasr al-Bint.",
    },
  },
  "petra-street-of-facades": {
    name: { en: "Street of Facades", ar: "شارع الواجهات", fr: "La Rue des Façades" },
    facts: {
      height: { en: "40+ cliff tombs", ar: "+40 مقبرة جرفية", fr: "+40 tombes rupestres" },
      era: { en: "1st c. BCE–CE", ar: "القرن 1 ق.م–1 م", fr: "Ier s. av.–apr. J.-C." },
      style: { en: "Crow-step merlons", ar: "شرفات متدرجة", fr: "Créneaux à redans" },
    },
    voiceStory: {
      en: "Walking beyond the Treasury toward the Theatre leads along the Street of Facades, where dozens of Nabataean family tombs rise tier upon tier up both canyon walls. Their iconic crow-step merlons crown every chamber like stone staircases to the sky.",
      ar: "بعد الخزنة باتجاه المدرج يمتد شارع الواجهات، حيث تتراصّ عشرات المقابر النبطية العائلية في طوابق متتالية على جانبي الوادي. وتعلوها شرفات مسنّنة متدرجة تمنح الصخور إيقاعاً معمارياً فريداً.",
      fr: "En quittant le Trésor vers le théâtre s'ouvre la rue des Façades, bordée de dizaines de tombes nabatéennes superposées sur les parois du canyon. Leurs créneaux à redans couronnent chaque façade comme des escaliers vers le ciel.",
    },
  },
  "petra-obelisk-tomb": {
    name: { en: "Obelisk Tomb", ar: "قبر المسلات", fr: "La Tombe des Obélisques" },
    facts: {
      height: { en: "4 sculpted obelisks", ar: "4 مسلات منحوتة", fr: "4 obélisques sculptés" },
      era: { en: "1st c. CE", ar: "القرن 1 م", fr: "Ier s. apr. J.-C." },
      style: { en: "Two-tier funerary", ar: "طابقي جنائزي", fr: "Funéraire à 2 niveaux" },
    },
    voiceStory: {
      en: "Along the outer approach to the Siq stands the Obelisk Tomb, crowned by four tall tapered pyramids honoring members of a prominent Nabataean family. Beneath it lies the Bab as-Siq Triclinium, once used for sacred memorial banquets.",
      ar: "على مشارف الطريق المؤدي إلى السيق يقف قبر المسلات متوّجاً بأربع مسلات هرمية ترمز لأفراد عائلة نبطية مرموقة. وأسفله قاعة الطعام الجنائزية التي كانت تشهد الولائم التكريمية القديمة.",
      fr: "Sur le chemin menant au Sîq se dresse la Tombe des Obélisques, surmontée de quatre obélisques pyramidaux rendant hommage aux membres d'une famille nabatéenne. En dessous se trouve le triclinium dédié aux banquets funéraires.",
    },
  },
  "petra-djinn-blocks": {
    name: { en: "Djinn Blocks", ar: "صخور الجن", fr: "Les Blocs des Djinns" },
    facts: {
      height: { en: "Bab as-Siq monoliths", ar: "مكعبات باب السيق", fr: "Monolithes de Bab as-Sîq" },
      era: { en: "Early Nabataean", ar: "نبطي مبكر", fr: "Nabatéen ancien" },
      style: { en: "Isolated rock towers", ar: "نصب مستقلة", fr: "Tours isolées" },
    },
    voiceStory: {
      en: "Near the trailhead rise the enigmatic Djinn Blocks, massive standalone sandstone cubes isolated from surrounding cliffs by Nabataean stonecutters. Though folklore called them dwellings of desert spirits, archaeologists identify them as early commemorative monuments.",
      ar: "قرب بداية المسار تنتصب صخور الجن، وهي مكعبات صخرية ضخمة فُصلت بعناية عن الجبل لتبقى قائمة بمفردها. ورغم تسميتها الشعبية، يرجّح علماء الآثار أنها كانت نصباً تذكارية نبطية مبكرة.",
      fr: "À l'entrée du site se dressent les mystérieux Blocs des Djinns, imposants cubes monolithiques dégagés de la roche mère par les sculpteurs nabatéens. Selon les archéologues, il s'agissait de monuments commémoratifs parmi les plus anciens de Pétra.",
    },
  },
  "petra-temple-of-winged-lions": {
    name: { en: "Temple of the Winged Lions", ar: "معبد الأسود المجنحة", fr: "Le Temple des Lions Ailés" },
    facts: {
      height: { en: "Carved lion capitals", ar: "تيجان أسود مجنحة", fr: "Chapiteaux aux lions" },
      era: { en: "1st c. CE", ar: "القرن 1 م", fr: "Ier s. apr. J.-C." },
      style: { en: "Painted sanctuary", ar: "معبد جصي ملوّن", fr: "Sanctuaire peint" },
    },
    voiceStory: {
      en: "Overlooking the Colonnaded Street, the Temple of the Winged Lions earned its name from intricate carved feline sculptures crowning its inner column capitals. Archaeologists uncovered painted plaster, marble altars, and bustling artisan workshops surrounding the sanctuary.",
      ar: "يطل معبد الأسود المجنحة على الشارع المعمد، واستمد اسمه من تماثيل الأسود المجنحة المنحوتة ببراعة على تيجان أعمدته الداخلية. وكشفت الحفريات حوله عن جدران جصية ملوّنة وورش حرفية متكاملة.",
      fr: "Surplombant la rue à colonnades, le Temple des Lions Ailés doit son nom aux sculptures de lions ailés ornant les chapiteaux de sa salle intérieure. Les fouilles y ont révélé des enduits peints et des ateliers d'artisans tout autour.",
    },
  },
  "petra-museum": {
    name: { en: "Petra Museum", ar: "متحف البتراء", fr: "Le Musée de Pétra" },
    facts: {
      height: { en: "280+ artifacts", ar: "+280 قطعة أثرية", fr: "+280 artefacts" },
      era: { en: "Opened 2019", ar: "افتُتح 2019", fr: "Ouvert en 2019" },
      style: { en: "Modern gallery", ar: "متحف حديث", fr: "Galerie moderne" },
    },
    voiceStory: {
      en: "Beside the Visitor Center, the Petra Museum brings centuries of Nabataean engineering, trade routes, jewelry, and water mastery to life through curated archaeological artifacts from across the valley.",
      ar: "بجوار مركز الزوار يعرض متحف البتراء مئات القطع الأثرية النادرة التي تحكي قصة الهندسة المائية والتجارة الدولية والفنون النبطية عبر العصور.",
      fr: "Près du centre des visiteurs, le musée de Pétra rassemble des objets archéologiques rares illustrant le génie hydraulique, le commerce caravanier et l'art raffiné des Nabatéens.",
    },
  },
};

export const VR_HOTSPOT_I18N: Record<string, { title: LocalizedText; detail: LocalizedText }> = {
  "siq-walls": {
    title: { en: "Rising Sandstone Gorge", ar: "جدران الوادي الصخرية", fr: "Gorge de grès monumentale" },
    detail: { en: "Narrow tectonic fissure carved and smoothed by water into walls towering up to 80 meters overhead.", ar: "صدع طبيعي ضيق صقلته السيول عبر آلاف السنين بواجهات ترتفع حتى 80 متراً.", fr: "Fissure tectonique étroite polie par l'eau, avec des parois s'élevant jusqu'à 80 mètres." },
  },
  "siq-channels": {
    title: { en: "Nabataean Water Channels", ar: "قنوات المياه النبطية", fr: "Canaux d'eau nabatéens" },
    detail: { en: "Rock-cut gravity aqueducts once carried fresh spring water from Wadi Musa into the ancient city.", ar: "أقنية حجرية منحوتة كانت تنقل مياه الينابيع العذبة بالجاذبية من وادي موسى إلى قلب المدينة.", fr: "Aqueducs taillés dans la roche acheminant l'eau de source de Wadi Musa vers la cité." },
  },
  "siq-paving": {
    title: { en: "Ancient Flagstone Trail", ar: "الرصف الحجري القديم", fr: "Voie dallée antique" },
    detail: { en: "Worn Roman-era stone slabs still guide visitors along the historic ceremonial entrance route.", ar: "ألواح حجرية تعود للعهد الروماني ما زالت ترشد الزوار عبر طريق المواكب التاريخي.", fr: "Dalles d'époque romaine guidant encore les visiteurs sur la voie cérémonielle." },
  },
  "treasury-urn": {
    title: { en: "Tholos & Central Urn", ar: "القبة والجرة العلوية", fr: "Tholos et urne centrale" },
    detail: { en: "A sculpted urn crowns the upper rotunda; legend claimed it held pharaoh's gold, giving Al-Khazneh its name.", ar: "جرة حجرية تتوّج الواجهة؛ نسجت حولها الأساطير حكاية كنز فرعون فسمّيت الخزنة.", fr: "Une urne sculptée couronne la rotonde ; la légende du trésor d'un pharaon lui donna son nom." },
  },
  "treasury-facade": {
    title: { en: "Corinthian Rock-Cut Facade", ar: "الواجهة الكورنثية المنحوتة", fr: "Façade corinthienne taillée" },
    detail: { en: "Carved directly from the living sandstone cliff from top down to minimize scaffolding mistakes.", ar: "نُحتت مباشرة من الصخر الطبيعي من الأعلى إلى الأسفل بدقة معمارية فائقة.", fr: "Sculptée directement dans la falaise de haut en bas pour limiter les erreurs." },
  },
  "treasury-mouth": {
    title: { en: "Siq Canyon Exit", ar: "مخرج السيق", fr: "Sortie du Sîq" },
    detail: { en: "Look 180° behind you to see the shadowed slot canyon where the dramatic reveal begins.", ar: "استدر 180° خلفك لترى فم السيق الظليل الذي تنكشف منه الخزنة فجأة.", fr: "Regardez à 180° derrière vous pour apercevoir la faille ombragée du Sîq." },
  },
  "monastery-door": {
    title: { en: "Monumental Portal", ar: "البوابة المهيبة", fr: "Portail monumental" },
    detail: { en: "Standing nearly 8 meters tall, the entrance dwarfs visitors on the vast mountain plateau.", ar: "يصل ارتفاع المدخل إلى نحو 8 أمتار مما يُظهر ضخامة المعلم مقارنة بحجم الزائر.", fr: "Haute de près de 8 mètres, l'entrée domine l'immense esplanade montagneuse." },
  },
  "monastery-urn": {
    title: { en: "Colossal Upper Urn", ar: "الجرة العملاقة العلوية", fr: "Urne colossale" },
    detail: { en: "At roughly 48 meters wide and 45 meters high, Ad Deir surpasses even the Treasury in scale.", ar: "بعرض يقارب 48 متراً وارتفاع 45 متراً، يتفوّق الدير على الخزنة بضخامته.", fr: "Large d'environ 48 mètres et haut de 45 mètres, Ad-Deir surpasse le Trésor en taille." },
  },
  "monastery-vista": {
    title: { en: "Wadi Araba Horizon", ar: "أفق وادي عربة", fr: "Horizon de Wadi Araba" },
    detail: { en: "Turn around 180° for sweeping views across deep sandstone canyons toward the Jordan Valley.", ar: "استدر 180° لمشاهدة الأودية العميقة الممتدة نحو غور الأردن.", fr: "Tournez-vous à 180° pour admirer les profonds canyons vers la vallée du Jourdain." },
  },
  "royal-urn": {
    title: { en: "Urn Tomb Terrace", ar: "شرفة قبر الجرة", fr: "Terrasse de la Tombe de l'Urne" },
    detail: { en: "Elevated above grand vaulted arches, offering commanding views over the entire city center.", ar: "ترتفع فوق أقواس مقنطرة ضخمة وتطل على قلب المدينة الأثرية كاملاً.", fr: "Élevée sur de vastes voûtes, elle offre une vue dégagée sur le centre antique." },
  },
  "royal-silk": {
    title: { en: "Silk Tomb Strata", ar: "طبقات قبر الحرير", fr: "Strates de la Tombe de la Soie" },
    detail: { en: "Natural iron and manganese oxides swirl across the cliff face in vivid rose, gold, and violet bands.", ar: "أكاسيد الحديد والمنغنيز ترسم تموّجات طبيعية مدهشة بالوردي والذهبي والبنفسجي.", fr: "Oxydes naturels dessinant des rubans rose, or et violet dans la falaise." },
  },
  "royal-valley": {
    title: { en: "Lower City Vista", ar: "إطلالة المدينة السفلية", fr: "Vue sur la ville basse" },
    detail: { en: "Look behind toward the ancient basin and the western sandstone mountain massif.", ar: "التفت للخلف نحو الحوض الأثري وسلسلة الجبال الغربية.", fr: "Regardez en arrière vers le bassin antique et le massif occidental." },
  },
  "theatre-cavea": {
    title: { en: "Rock-Cut Seating Tiers", ar: "صفوف المقاعد المنحوتة", fr: "Gradins taillés dans le roc" },
    detail: { en: "Roughly 45 semicircular rows hewn straight into the mountainside could seat several thousand spectators.", ar: "قرابة 45 صفاً نصف دائري نُحتت في الجبل لاستيعاب آلاف المتفرجين.", fr: "Environ 45 rangées semi-circulaires creusées dans la roche pour des milliers de spectateurs." },
  },
  "theatre-tombs": {
    title: { en: "Upper Cliff Tombs", ar: "مقابر الجرف العلوي", fr: "Tombes de la falaise supérieure" },
    detail: { en: "Earlier Nabataean tomb chambers were sliced open when the theatre expanded into the hillside.", ar: "انكشفت غرف مقابر نبطية أقدم عندما توسّع حفر المدرج في سفح الجبل.", fr: "D'anciennes chambres funéraires furent ouvertes lors de l'agrandissement du théâtre." },
  },
  "theatre-stage": {
    title: { en: "Orchestra & Wadi View", ar: "الساحة والوادي", fr: "Orchestre et vue du wadi" },
    detail: { en: "Turn 180° across the stone orchestra floor toward the sunlit canyon corridor.", ar: "استدر 180° عبر ساحة الأوركسترا الحجرية نحو ممر الوادي المضاء بالشمس.", fr: "Tournez à 180° sur le sol de l'orchestre face au couloir ensoleillé." },
  },
  "gt-columns": {
    title: { en: "Monumental Colonnade", ar: "الأعمدة المهيبة", fr: "Colonnade monumentale" },
    detail: { en: "Towering fluted sandstone columns framed both lower and upper sacred temenos terraces.", ar: "أعمدة حجرية شاهقة تحيط بالشرفتين العلوية والسفلية للمجمع المقدس.", fr: "Colonnes cannelées majestueuses encadrant les terrasses inférieure et supérieure." },
  },
  "gt-capitals": {
    title: { en: "Elephant-Headed Capitals", ar: "تيجان رؤوس الأفيال", fr: "Chapiteaux à têtes d'éléphants" },
    detail: { en: "Distinctive Nabataean stonework combined Hellenistic orders with desert-trade motifs.", ar: "نحت نبطي فريد جمع بين الطراز الهلنستي ورموز القوافل والتجارة الشرقية.", fr: "Sculpture nabatéenne mêlant style hellénistique et motifs du commerce oriental." },
  },
  "gt-terraces": {
    title: { en: "Stepped Civic Complex", ar: "المجمع المدرّج", fr: "Complexe en terrasses" },
    detail: { en: "Covering thousands of square meters south of the Colonnaded Street.", ar: "يمتد على آلاف الأمتار المربعة جنوب الشارع المعمد.", fr: "S'étendant sur plusieurs milliers de mètres carrés au sud de la rue." },
  },
  "hp-altar": {
    title: { en: "Rock-Cut Altar & Basin", ar: "المذبح والحوض الحجري", fr: "Autel et bassin rupestres" },
    detail: { en: "Ceremonial offering table and carved drainage channels atop Jabal al-Madhbah.", ar: "منصة طقسية للقرابين وقنوات تصريف دقيقة أعلى جبل المذبح.", fr: "Table cérémonielle et rigoles de drainage au sommet du djebel al-Madhbah." },
  },
  "hp-obelisks": {
    title: { en: "Sacred Twin Obelisks", ar: "المسلتان المقدستان", fr: "Obélisques sacrés jumeaux" },
    detail: { en: "Carved by removing surrounding bedrock down to the ridge floor to symbolize the deities.", ar: "نُحتتا بإزالة الصخر المحيط بهما لترمزا إلى الآلهة النبطية القديمة.", fr: "Taillés en dégageant toute la roche environnante pour symboliser les divinités." },
  },
  "hp-pan": {
    title: { en: "360° Canyon Panorama", ar: "بانوراما الوادي 360°", fr: "Panorama du canyon à 360°" },
    detail: { en: "From this summit plateau, Petra's entire rose-sandstone basin unfolds below.", ar: "من هذه القمة تنكشف كامل تضاريس وحوض البتراء الوردي بالأسفل.", fr: "Depuis ce plateau, tout le bassin gréseux rose de Pétra se déploie en contrebas." },
  },
  "cs-gate": {
    title: { en: "Temenos Archway Gate", ar: "بوابة التيمينوس المقوسة", fr: "Porte du Téménos" },
    detail: { en: "The triple-bay triumphal arch marks the sacred entrance toward Qasr al-Bint.", ar: "قوس نصر ثلاثي الفتحات يحدّد المدخل المقدس نحو قصر البنت.", fr: "L'arc triomphal à triple baie marque l'entrée sacrée vers Qasr al-Bint." },
  },
  "cs-columns": {
    title: { en: "Civic Boulevard Columns", ar: "أعمدة الجادة المدنية", fr: "Colonnes du boulevard civique" },
    detail: { en: "Refurbished during the Roman annexation as Petra's bustling commercial thoroughfare.", ar: "جُددت في العهد الروماني لتصبح الجادة التجارية الرئيسية للبتراء.", fr: "Restaurées à l'époque romaine pour la grande artère commerçante de la cité." },
  },
  "cs-paving": {
    title: { en: "Fitted Stone Roadway", ar: "الطريق الحجري المرصوف", fr: "Chaussée dallée" },
    detail: { en: "Original sandstone paving blocks flanked by stepped pedestrian sidewalks.", ar: "بلاط حجري أصلي تحفّه أرصفة مشاة متدرجة على الجانبين.", fr: "Blocs de grès d'origine bordés de trottoirs à degrés." },
  },
  "sof-merlons": {
    title: { en: "Crow-Step Tomb Row", ar: "صف الشرفات المتدرجة", fr: "Rangée de tombes à redans" },
    detail: { en: "Classic Assyrian-inspired Nabataean stepped merlons crown dozens of multi-tier cliff tombs.", ar: "شرفات مسنّنة مستوحاة من الفن الآشوري تعلو عشرات المقابر المنحوتة.", fr: "Créneaux à degrés d'inspiration assyrienne couronnant des dizaines de tombes." },
  },
  "sof-chambers": {
    title: { en: "Tiered Burial Chambers", ar: "غرف الدفن المتدرجة", fr: "Chambres funéraires étagées" },
    detail: { en: "Smaller family tombs cluster along both canyon walls leading from the Treasury toward the Theatre.", ar: "مقابر عائلية متجاورة ترتفع على جداري الوادي بين الخزنة والمدرج.", fr: "Tombes familiales groupées sur les parois entre le Trésor et le Théâtre." },
  },
};

export function getLocalizedPoiName(locale: Locale, poiId: POIId, fallback: string): string {
  return PETRA_POI_I18N[poiId]?.name[locale] ?? fallback;
}

export function getLocalizedPoiStory(locale: Locale, poiId: POIId, fallbackName: string): string {
  return PETRA_POI_I18N[poiId]?.voiceStory[locale] ?? fallbackName;
}

export function getLocalizedPoiFacts(locale: Locale, poiId: POIId): string[] {
  const f = PETRA_POI_I18N[poiId]?.facts;
  if (!f) return [];
  return [f.height[locale], f.era[locale], f.style[locale]];
}

export function getLocalizedHotspot(locale: Locale, hs: VRHotspot): { title: string; detail: string } {
  const entry = VR_HOTSPOT_I18N[hs.id];
  if (!entry) return { title: hs.title, detail: hs.detail };
  return { title: entry.title[locale], detail: entry.detail[locale] };
}
