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
  navHotels: { en: "Hotels", ar: "الفنادق", fr: "Hôtels" },
  navRestaurants: { en: "Restaurants", ar: "المطاعم", fr: "Restaurants" },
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
  titleVRB: { en: "Petra.", ar: "البترا.", fr: "Pétra." },
  visitsSingular: { en: "selected visit", ar: "زيارة مختارة", fr: "visite sélectionnée" },
  visitsPlural: { en: "selected visits", ar: "زيارات مختارة", fr: "visites sélectionnées" },
  fromPrefix: { en: "from", ar: "من", fr: "depuis" },

  // Time of day lighting
  timeDay: { en: "Day", ar: "نهار", fr: "Jour" },
  timeSunset: { en: "Sunset", ar: "غروب", fr: "Coucher" },
  timeNight: { en: "Night", ar: "البترا ليلاً", fr: "Nuit" },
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
  openStreetView: { en: "Open exact landmark on Google Maps", ar: "افتح المعلم على خرائط Google", fr: "Ouvrir ce monument sur Google Maps" },
  aboutLandmark: { en: "About this landmark", ar: "نبذة عن المعلم", fr: "À propos du monument" },
  openGoogleMaps: { en: "Google Maps", ar: "خرائط جوجل", fr: "Google Maps" },
  navEmergency: { en: "Safety & Emergency", ar: "الطوارئ والسلامة", fr: "Urgences & Sécurité" },
  emergencyHeading: { en: "Emergency & visitor safety numbers.", ar: "أرقام الطوارئ وسلامة الزوار.", fr: "Numéros d'urgence et sécurité." },
  emergencySubtitle: {
    en: "Official emergency, medical, tourist police, and Petra Visitor Center numbers — tap any number to call.",
    ar: "أرقام رسمية للطوارئ والإسعاف والشرطة السياحية ومركز زوار البترا — اضغط على أي رقم للاتصال مباشرة.",
    fr: "Numéros officiels d'urgence, secours, police touristique et centre des visiteurs — touchez pour appeler.",
  },
  emergencySource: { en: "Sources: jordan.gov.jo · pdtra.gov.jo", ar: "المصادر: jordan.gov.jo · pdtra.gov.jo", fr: "Sources : jordan.gov.jo · pdtra.gov.jo" },
  emergencyUnified: { en: "Unified Emergency (Police · Ambulance · Civil Defense)", ar: "الطوارئ الموحدة (الشرطة · الإسعاف · الدفاع المدني)", fr: "Urgence unifiée (Police · Ambulance · Défense civile)" },
  emergencyClinic: { en: "Petra Onsite Aid Clinic (PDTRA)", ar: "عيادة الطوارئ داخل البترا (PDTRA)", fr: "Clinique de secours sur site (PDTRA)" },
  emergencyTouristPetra: { en: "Tourist Police — Petra Visitor Center", ar: "الشرطة السياحية — مركز زوار البترا", fr: "Police touristique — Centre des visiteurs" },
  emergencyTouristJordan: { en: "Jordan Tourist Police Hotline", ar: "الخط الساخن للشرطة السياحية الأردنية", fr: "Ligne directe Police touristique (Jordanie)" },
  emergencyVisitorCenter: { en: "Petra Visitor Center (PDTRA)", ar: "مركز زوار البترا (PDTRA)", fr: "Centre des visiteurs de Pétra (PDTRA)" },
  emergencyInfoCenter: { en: "Petra Information Call Center", ar: "مركز استعلامات البترا", fr: "Centre d'information de Pétra" },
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
  streetViewShort: { en: "Google Maps", ar: "خرائط جوجل", fr: "Google Maps" },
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
  captionPetra: { en: "Petra", ar: "البترا", fr: "Pétra" },
  languageLabel: { en: "Language", ar: "اللغة", fr: "Langue" },

  // Footer
  footerTagline: {
    en: "Personalized heritage journeys designed around your time, interests, and budget.",
    ar: "رحلات تراثية مخصّصة مصمَّمة حول وقتك واهتماماتك وميزانيتك.",
    fr: "Des parcours patrimoniaux sur mesure adaptés à votre temps, vos intérêts et votre budget.",
  },
  footerExplore: { en: "Explore", ar: "استكشف", fr: "Explorer" },
  footerDestinations: { en: "Destinations", ar: "الوجهات", fr: "Destinations" },
  footerAllDestinations: { en: "All destinations", ar: "جميع الوجهات", fr: "Toutes les destinations" },
  footerDisclaimer: {
    en: "ATHAR is in early development. Petra is the initial pilot destination.",
    ar: "أثر في مرحلة التطوير الأولى. البترا هي الوجهة التجريبية الأولى.",
    fr: "ATHAR est en cours de développement initial. Pétra est la destination pilote.",
  },

  // Destinations
  destEyebrow: { en: "Destinations", ar: "الوجهات", fr: "Destinations" },
  destPageTitle: { en: "Heritage destinations in Jordan", ar: "الوجهات التراثية في الأردن", fr: "Destinations patrimoniales en Jordanie" },
  destPageDesc: {
    en: "ATHAR is launching with Petra as its pilot destination. Additional destinations will be added in later stages.",
    ar: "تنطلق منصة أثر بالبترا كوجهة تجريبية أولى، وستُضاف وجهات أردنية أخرى في مراحل لاحقة.",
    fr: "ATHAR démarre avec Pétra comme destination pilote. D'autres sites seront ajoutés par la suite.",
  },
  destSingleEyebrow: { en: "Destination", ar: "الوجهة", fr: "Destination" },
  destPetra: { en: "Petra", ar: "البترا", fr: "Pétra" },
  destJerash: { en: "Jerash", ar: "جرش", fr: "Jérash" },
  destWadiRum: { en: "Wadi Rum", ar: "وادي رم", fr: "Wadi Rum" },
  destSummaryPetra: {
    en: "The first destination ATHAR is being built around. Journey planning for Petra is in active development.",
    ar: "الوجهة الأولى التي بُنيت حولها منصة أثر. تخطيط رحلة البترا قيد التطوير النشط.",
    fr: "La première destination développée sur ATHAR. La planification de Pétra est en évolution active.",
  },
  destSummaryJerash: { en: "Planned for a future stage of ATHAR.", ar: "مخطَّط إضافتها في مرحلة قادمة من أثر.", fr: "Prévue pour une phase future d'ATHAR." },
  destSummaryWadiRum: { en: "Planned for a future stage of ATHAR.", ar: "مخطَّط إضافتها في مرحلة قادمة من أثر.", fr: "Prévue pour une phase future d'ATHAR." },
  statusPilot: { en: "MVP Pilot", ar: "نسخة تجريبية", fr: "Pilote MVP" },
  statusComingSoon: { en: "Coming Soon", ar: "قريباً", fr: "Bientôt" },
  notYetAvailable: { en: "Not yet available", ar: "غير متاحة حالياً", fr: "Pas encore disponible" },
  explorePrefix: { en: "Explore", ar: "استكشف", fr: "Explorer" },
  planJourneyTo: { en: "Plan a journey to", ar: "خطّط رحلة إلى", fr: "Planifier une visite à" },
  destPrepTitle: { en: "Destination content is in preparation", ar: "محتوى الوجهة قيد الإعداد", fr: "Contenu de la destination en préparation" },
  destPrepBody: {
    en: "Information about this destination will be published here once gathered from reliable sources. Nothing on this page should be read as verified visitor information yet.",
    ar: "ستُنشر معلومات هذه الوجهة هنا فور توثيقها من مصادر رسمية موثوقة. لا يُعدّ محتوى هذه الصفحة بديلاً عن البيانات الرسمية بعد.",
    fr: "Les informations sur cette destination seront publiées dès qu'elles seront confirmées auprès de sources fiables.",
  },
  destInPreparation: { en: "In preparation", ar: "قيد الإعداد", fr: "En préparation" },
  destSecOverviewTitle: { en: "Overview", ar: "نظرة عامة", fr: "Aperçu" },
  destSecOverviewDesc: {
    en: "An introduction to the destination and its heritage context.",
    ar: "مدخل تعريفي إلى الوجهة وسياقها التراثي والتاريخي.",
    fr: "Une introduction à la destination et à son contexte patrimonial.",
  },
  destSecPlacesTitle: { en: "Heritage places", ar: "المعالم التراثية", fr: "Sites patrimoniaux" },
  destSecPlacesDesc: {
    en: "The places within the destination that a journey can include.",
    ar: "المعالم داخل الوجهة التي يمكن أن تشملها رحلتك المخصّصة.",
    fr: "Les sites de la destination que votre parcours peut inclure.",
  },
  destSecVisitorTitle: { en: "Visitor information", ar: "معلومات الزوار", fr: "Informations pratiques" },
  destSecVisitorDesc: {
    en: "Practical details such as access and opening information, shown with their source and confidence.",
    ar: "تفاصيل عملية مثل الدخول وأوقات العمل مع مصدر كل معلومة ومستوى موثوقيتها.",
    fr: "Détails pratiques comme l'accès et les horaires, affichés avec leur source et fiabilité.",
  },
  destSecStoriesTitle: { en: "Cultural stories", ar: "القصص الثقافية", fr: "Récits culturels" },
  destSecStoriesDesc: {
    en: "Narratives that give context to the places along a journey.",
    ar: "حكايات وسياقات تاريخية تُحيي كل معلم على امتداد مسارك.",
    fr: "Des récits qui donnent tout leur sens aux lieux traversés.",
  },

  // Confidence vocabulary
  confVerified: { en: "Verified", ar: "موثّق", fr: "Vérifié" },
  confEstimated: { en: "Estimated", ar: "تقديري", fr: "Estimé" },
  confDemo: { en: "Demo", ar: "تجريبي", fr: "Démo" },
  confUnknown: { en: "Unknown", ar: "غير مؤكد", fr: "Inconnu" },
  confVerifiedDesc: { en: "Backed by a recorded official source.", ar: "مستند إلى مصدر رسمي موثّق.", fr: "Appuyé par une source officielle enregistrée." },
  confEstimatedDesc: { en: "A planning estimate, identified as such.", ar: "تقدير تخطيطي موضَّح بوضوح.", fr: "Une estimation de planification clairement identifiée." },
  confDemoDesc: { en: "A prototype planning value, not measured.", ar: "قيمة نموذجية أولية غير مقاسة ميدانياً.", fr: "Une valeur de prototype non mesurée." },
  confUnknownDesc: { en: "Not yet confirmed; never treated as zero.", ar: "غير مؤكدة بعد ولا تُحتسب صفراً أبداً.", fr: "Non confirmée ; jamais considérée comme nulle." },

  // Home page
  homeEyebrowPetra: { en: "PETRA", ar: "البترا", fr: "PÉTRA" },
  homeEyebrowPilot: { en: "ATHAR PILOT", ar: "نسخة أثر التجريبية", fr: "PILOTE ATHAR" },
  homeHeroLine1: { en: "Don’t just visit Petra.", ar: "لا تكتفِ بزيارة البترا.", fr: "Ne visitez pas seulement Pétra." },
  homeHeroLine2: { en: "Follow a journey", ar: "عِش رحلة", fr: "Suivez un parcours" },
  homeHeroLine3: { en: "built for you.", ar: "مصمَّمة لك.", fr: "conçu pour vous." },
  homeHeroLede: {
    en: "Share your time, interests and budget. ATHAR checks your visit constraints to build an ordered Petra journey.",
    ar: "شاركنا وقتك واهتماماتك وميزانيتك، فيتحقق أثر من قيود زيارتك ليصمّم لك مساراً مرتباً داخل البترا.",
    fr: "Partagez votre temps, vos intérêts et votre budget. ATHAR vérifie vos contraintes pour bâtir votre itinéraire à Pétra.",
  },
  homeExplorePetra: { en: "Explore Petra", ar: "استكشف البترا", fr: "Explorer Pétra" },
  homeStagePilot: { en: "PETRA PILOT", ar: "تجربة البترا", fr: "PILOTE PÉTRA" },
  homeStageCanvas: { en: "JOURNEY CANVAS", ar: "خريطة الرحلة", fr: "CARTE DU PARCOURS" },
  homeStageExample: { en: "ILLUSTRATIVE EXAMPLE", ar: "مثال توضيحي", fr: "EXEMPLE ILLUSTRATIF" },
  homeExampleStop: { en: "EXAMPLE STOP", ar: "محطة توضيحية", fr: "ÉTAPE EXEMPLE" },
  homeStageLegend: {
    en: "Illustrative journey order—not a geographic walking route.",
    ar: "ترتيب توضيحي للمسار — وليس خريطة ملاحة جغرافية.",
    fr: "Ordre illustratif — ne remplace pas un itinéraire GPS.",
  },
  homeHowHeading: { en: "How ATHAR works", ar: "كيف يعمل أثر", fr: "Comment fonctionne ATHAR" },
  homeYourVisit: { en: "YOUR VISIT", ar: "تفاصيل زيارتك", fr: "VOTRE VISITE" },
  homeYourDetails: { en: "your details", ar: "مدخلاتك", fr: "vos critères" },
  homeEngineCaption: { en: "JOURNEY ENGINE", ar: "محرك الرحلات", fr: "MOTEUR D'ITINÉRAIRE" },
  homeBecomes: { en: "becomes", ar: "تتحول إلى", fr: "devient" },
  homeYourPetraJourney: { en: "YOUR PETRA JOURNEY", ar: "رحلتك في البترا", fr: "VOTRE PARCOURS À PÉTRA" },
  homeInputDate: { en: "Visit date", ar: "تاريخ الزيارة", fr: "Date de visite" },
  homeInputStart: { en: "Start time", ar: "وقت البداية", fr: "Heure de départ" },
  homeInputAvailable: { en: "Available time", ar: "الوقت المتاح", fr: "Temps disponible" },
  homeInputInterests: { en: "Interests", ar: "الاهتمامات", fr: "Intérêts" },
  homeInputBudget: { en: "Budget (JOD)", ar: "الميزانية (د.أ)", fr: "Budget (JOD)" },
  homeStoryLine1: { en: "A route is a story", ar: "كل مسار حكاية", fr: "Un itinéraire est un récit" },
  homeStoryLine2: { en: "with room to breathe.", ar: "تمشي فيها على مهلك.", fr: "qui vous laisse respirer." },
  homeStoryBody: {
    en: "ATHAR turns the places that match your visit into an ordered sequence you can follow. The stops below are an illustrative example, not a generated journey.",
    ar: "يحوّل أثر المعالم المناسبة لوقتك واهتماماتك إلى تسلسل واضح يمكنك اتّباعه. المحطات أدناه مثال توضيحي فقط وليست رحلة مولَّدة.",
    fr: "ATHAR transforme les lieux adaptés à votre visite en une séquence claire. Les étapes ci-dessous sont un exemple illustratif.",
  },
  homeStopNote1: { en: "The example journey begins here.", ar: "هنا تبدأ الرحلة التوضيحية.", fr: "L'exemple de parcours commence ici." },
  homeStopNote2: { en: "A second stop in the example order.", ar: "المحطة الثانية في الترتيب التوضيحي.", fr: "Deuxième étape de l'ordre illustratif." },
  homeStopNote3: { en: "A third stop in the example order.", ar: "المحطة الثالثة في الترتيب التوضيحي.", fr: "Troisième étape de l'ordre illustratif." },
  homeViewsKicker: { en: "A JOURNEY, SEEN FOUR WAYS", ar: "رحلة واحدة بأربع زوايا", fr: "UN PARCOURS, QUATRE VUES" },
  homeViewsLine1: { en: "One personal route.", ar: "مسار واحد شخصي.", fr: "Un itinéraire unique." },
  homeViewsLine2: { en: "More ways to understand it.", ar: "وطرق أعمق لاكتشافه.", fr: "Plus de façons de le vivre." },
  homeViewsSubtitle: {
    en: "Static previews of existing ATHAR capabilities. Your journey result brings these views together.",
    ar: "معاينة ثابتة لقدرات أثر الحالية. نتيجة رحلتك تجمع كل هذه العروض معاً.",
    fr: "Aperçus des fonctionnalités d'ATHAR. Votre résultat réunit toutes ces vues.",
  },
  homeStaticPreview: { en: "STATIC PREVIEW", ar: "معاينة ثابتة", fr: "APERÇU" },
  homeViewTimelineTitle: { en: "Timeline", ar: "الجدول الزمني", fr: "Chronologie" },
  homeViewTimelineDesc: {
    en: "Your stops in order, scheduled around your start time and available hours.",
    ar: "محطاتك بالترتيب، موزَّعة حول وقت البداية والساعات المتاحة لك.",
    fr: "Vos étapes dans l'ordre, calées sur votre heure de départ et votre durée.",
  },
  homeViewRouteTitle: { en: "Route", ar: "المسار", fr: "Itinéraire" },
  homeViewRouteDesc: {
    en: "The stops of your journey shown in order on a map of Petra.",
    ar: "محطات رحلتك معروضة بالترتيب على خريطة البترا التفاعلية.",
    fr: "Les étapes de votre visite affichées dans l'ordre sur la carte de Pétra.",
  },
  homeViewHeritageTitle: { en: "Heritage", ar: "السياق التراثي", fr: "Patrimoine" },
  homeViewHeritageDesc: {
    en: "Cultural context for each stop, presented with its sources.",
    ar: "معلومات ثقافية وتاريخية لكل معلم مع إرفاق مصادرها.",
    fr: "Contexte culturel de chaque étape accompagné de ses sources.",
  },
  homeView3dTitle: { en: "360° VR", ar: "واقع افتراضي 360°", fr: "VR 360°" },
  homeView3dDesc: {
    en: "Step inside all 14 Petra landmarks in interactive 360° VR with narrated audio.",
    ar: "ادخل جميع معالم البترا الـ 14 بتجربة واقع افتراضي 360° مع شرح صوتي.",
    fr: "Entrez dans les 14 monuments de Pétra en VR 360° avec audio guidé.",
  },
  homeLayeredSandstone: { en: "Layered sandstone.", ar: "طبقات الصخر الوردي.", fr: "Grès stratifié." },
  homeConfKicker: { en: "THE JOURNEY SHOULD EARN YOUR TRUST", ar: "رحلة تستحق ثقتك", fr: "UN PARCOURS DIGNE DE CONFIANCE" },
  homeConfHeading: { en: "Confidence & sources", ar: "الموثوقية والمصادر", fr: "Fiabilité & sources" },
  homeConfBody: {
    en: "ATHAR labels the details of every journey as verified, estimated, demo or unknown—so you can see what is sourced and what remains uncertain.",
    ar: "يصنّف أثر كل معلومة في رحلتك إلى: موثّق، تقديري، تجريبي، أو غير مؤكد — لترى بوضوح ما هو مدعوم بمصدر وما هو تقديري.",
    fr: "ATHAR classe chaque détail en vérifié, estimé, démo ou inconnu afin de distinguer clairement les données sourcées.",
  },
  homeConfReportLabel: { en: "JOURNEY REPORT", ar: "تقرير الرحلة", fr: "RAPPORT DE PARCOURS" },
  homeConfReportBody: {
    en: "Each journey comes with a Journey Report that lists the sources behind its details, and ATHAR explains why when a journey cannot be built.",
    ar: "يصدر مع كل رحلة تقرير مفصّل يسرد المصادر خلف كل معلومة، ويشرح السبب بوضوح إذا تعذّر بناء مسار ضمن قيودك.",
    fr: "Chaque parcours inclut un rapport détaillant ses sources et explique clairement les limites éventuelles.",
  },
  homeVisitKickerA: { en: "YOUR VISIT", ar: "زيارتك", fr: "VOTRE VISITE" },
  homeVisitKickerB: { en: "JOURNEY PLANNER", ar: "مخطط الرحلات", fr: "PLANIFICATEUR" },
  homeVisitHeading: { en: "Start with what matters to you.", ar: "ابدأ بما يهمّك.", fr: "Commencez par l'essentiel." },
  homeVisitBody: {
    en: "Choose a few details now and continue in the planner, where ATHAR builds your Petra journey.",
    ar: "اختر بعض التفاصيل السريعة الآن وأكمل في المخطّط ليبني أثر رحلتك في البترا.",
    fr: "Renseignez quelques détails puis poursuivez dans le planificateur pour générer votre visite.",
  },
  homeChoose: { en: "Choose", ar: "اختر", fr: "Choisir" },
  homeBudgetPlaceholder: { en: "e.g. 50", ar: "مثال: 50", fr: "ex. 50" },
  hoursUnit: { en: "hours", ar: "ساعات", fr: "heures" },

  // Interests & Visitor categories
  interestHistory: { en: "History", ar: "التاريخ", fr: "Histoire" },
  interestArchitecture: { en: "Architecture", ar: "العمارة", fr: "Architecture" },
  interestAdventure: { en: "Adventure", ar: "المغامرة", fr: "Aventure" },
  interestPhotography: { en: "Photography", ar: "التصوير", fr: "Photographie" },
  interestCulture: { en: "Culture", ar: "الثقافة", fr: "Culture" },
  visitorJordanian: { en: "Jordanian", ar: "أردني", fr: "Jordanien" },
  visitorArab: { en: "Arab Visitor", ar: "زائر عربي", fr: "Visiteur arabe" },
  visitorInternational: { en: "International Visitor", ar: "زائر دولي", fr: "Visiteur international" },

  // Planner (/plan)
  planKicker: { en: "Journey planner", ar: "مخطط الرحلات", fr: "Planificateur" },
  planTitleA: { en: "Begin with the shape of your", ar: "ابدأ برسم ملامح", fr: "Dessinez la forme de votre" },
  planTitleB: { en: "day.", ar: "يومك.", fr: "journée." },
  planIntroBody: {
    en: "Tell ATHAR about your visit. These preferences will be used to build a journey around your time, interests and constraints.",
    ar: "أخبر أثر عن تفاصيل زيارتك، وسنستخدم اختياراتك لبناء مسار متوازن حول وقتك واهتماماتك وميزانيتك.",
    fr: "Parlez-nous de votre visite. Vos préférences guideront la création d'un parcours adapté à vos contraintes.",
  },
  planIntroNote: { en: "Planning for Petra, Jordan", ar: "التخطيط لرحلة البترا، الأردن", fr: "Planification pour Pétra, Jordanie" },
  planSeqHeading: { en: "Your planning sequence", ar: "خطوات التخطيط", fr: "Étapes de planification" },
  planNeedsAttention: { en: "Needs attention", ar: "يحتاج مراجعة", fr: "À vérifier" },
  planPhotoCaption: { en: "Petra · landscape study", ar: "البترا · دراسة للمكان", fr: "Pétra · paysage" },
  planStepDestTitle: { en: "Destination", ar: "الوجهة", fr: "Destination" },
  planStepDestHeading: { en: "Where will you go?", ar: "إلى أين ستذهب؟", fr: "Où allez-vous ?" },
  planStepDestDesc: {
    en: "Choose the place you are planning to visit. Only Petra is currently open for planning.",
    ar: "اختر الوجهة التي تخطّط لزيارتها. البترا هي المتاحة حالياً للتخطيط.",
    fr: "Choisissez le site à visiter. Seule Pétra est actuellement ouverte.",
  },
  planStepVisitorTitle: { en: "Visitor", ar: "فئة الزائر", fr: "Visiteur" },
  planStepVisitorHeading: { en: "Who is visiting?", ar: "من سيقوم بالزيارة؟", fr: "Qui visite ?" },
  planStepVisitorDesc: {
    en: "Official Petra entry prices differ by visitor category.",
    ar: "تختلف رسوم دخول البترا الرسمية حسب فئة الزائر.",
    fr: "Les tarifs officiels d'entrée à Pétra varient selon la catégorie.",
  },
  planStepTimingTitle: { en: "Timing", ar: "التوقيت", fr: "Horaires" },
  planStepTimingHeading: { en: "When will you be there?", ar: "متى ستكون هناك؟", fr: "Quand y serez-vous ?" },
  planStepTimingDesc: {
    en: "When you plan to visit, what time you start, and how long you can spend on site.",
    ar: "تاريخ زيارتك ووقت البداية والمدة المتاحة لك داخل الموقع.",
    fr: "La date prévue, l'heure de départ et le temps disponible sur place.",
  },
  planStepInterestsTitle: { en: "Interests", ar: "الاهتمامات", fr: "Intérêts" },
  planStepInterestsHeading: { en: "What draws you in?", ar: "ما الذي يشدّك أكثر؟", fr: "Qu'est-ce qui vous attire ?" },
  planStepInterestsDesc: {
    en: "Select everything that applies. Choose at least one.",
    ar: "اختر كل ما يناسبك (اهتمام واحد على الأقل).",
    fr: "Sélectionnez au moins un centre d'intérêt.",
  },
  planStepBudgetTitle: { en: "Budget", ar: "الميزانية", fr: "Budget" },
  planStepBudgetHeading: { en: "What is your budget?", ar: "ما هي ميزانيتك؟", fr: "Quel est votre budget ?" },
  planStepBudgetDesc: {
    en: "The total you plan to spend on your visit, in Jordanian Dinar.",
    ar: "المبلغ الكلي الذي تنوي إنفاقه خلال الزيارة بالدينار الأردني.",
    fr: "Le montant total prévu pour votre visite en dinar jordanien.",
  },
  planChooseDest: { en: "Choose destination", ar: "اختر الوجهة", fr: "Choisir une destination" },
  planChooseCat: { en: "Choose category", ar: "اختر الفئة", fr: "Choisir une catégorie" },
  planChooseTiming: { en: "Choose date and time", ar: "اختر التاريخ والوقت", fr: "Choisir date et heure" },
  planChooseInterests: { en: "Choose interests", ar: "اختر الاهتمامات", fr: "Choisir des intérêts" },
  planEnterAmount: { en: "Enter your amount", ar: "أدخل المبلغ", fr: "Saisissez un montant" },
  planAvailForPlanning: { en: "Available for planning", ar: "متاحة للتخطيط", fr: "Disponible" },
  planUnavailable: { en: "Unavailable", ar: "غير متاحة", fr: "Indisponible" },
  planVisitorLegend: { en: "Visitor category", ar: "فئة الزائر", fr: "Catégorie de visiteur" },
  planStartHint: { en: "Local time at the destination (Petra: Asia/Amman).", ar: "بالتوقيت المحلي للموقع (البترا: توقيت الأردن).", fr: "Heure locale de Pétra (Asia/Amman)." },
  planCustom: { en: "Custom", ar: "مخصّص", fr: "Personnalisé" },
  planCustomHoursLabel: { en: "Custom duration in hours", ar: "مدة مخصّصة بالساعات", fr: "Durée personnalisée (heures)" },
  planSelectAllApply: { en: "Select all that apply", ar: "اختر كل ما ينطبق", fr: "Tout sélectionner" },
  planOneError: { en: "One field needs your attention before continuing.", ar: "يوجد حقل واحد يحتاج إلى مراجعة قبل المتابعة.", fr: "Un champ nécessite votre attention." },
  planManyErrorsSuffix: { en: "fields need your attention before continuing.", ar: "حقول تحتاج إلى مراجعة قبل المتابعة.", fr: "champs nécessitent votre attention." },
  planBack: { en: "Back", ar: "رجوع", fr: "Retour" },
  planContinue: { en: "Continue", ar: "متابعة", fr: "Continuer" },
  planBuildJourney: { en: "Build My Journey", ar: "أنشئ رحلتي", fr: "Créer mon parcours" },
  planSaving: { en: "Saving preferences…", ar: "جارٍ حفظ التفضيلات…", fr: "Enregistrement…" },
  planEligibilityHeading: { en: "Entry price questions", ar: "أسئلة رسوم الدخول", fr: "Questions de tarif d'entrée" },
  planEligibilityIntro: {
    en: "A few yes/no answers match you to the correct official Petra entry price. We don't ask for documents or personal details.",
    ar: "إجابات سريعة (نعم / لا) لتحديد رسوم دخول البترا الرسمية المناسبة لك دون طلب وثائق شخصية.",
    fr: "Quelques réponses oui/non déterminent le tarif officiel sans demander de documents personnels.",
  },
  answerYes: { en: "Yes", ar: "نعم", fr: "Oui" },
  answerNo: { en: "No", ar: "لا", fr: "Non" },
  currencyJod: { en: "JOD", ar: "د.أ", fr: "JOD" },

  // Journey Result (/journey)
  jrEyebrow: { en: "Journey result", ar: "نتيجة الرحلة", fr: "Résultat" },
  jrRouteSuffix: { en: "route", ar: "مسار", fr: "parcours" },
  jrTitlePrefix: { en: "Your", ar: "رحلتك في", fr: "Votre parcours à" },
  jrTitleEm: { en: "journey, in sequence.", ar: "بالترتيب الزمني.", fr: "étape par étape." },
  jrHonesty: {
    en: "Generated by ATHAR from your preferences · visit order, not turn-by-turn navigation",
    ar: "أُنشئت بواسطة أثر بناءً على اختياراتك · ترتيب للمحطات وليس ملاحة ميدانية",
    fr: "Généré par ATHAR selon vos critères · ordre de visite, non guidage GPS",
  },
  jrHonestyDemo: {
    en: "includes prototype planning values",
    ar: "تتضمن قيماً تخطيطية تجريبية",
    fr: "inclut des valeurs de prototype",
  },
  jrPlanningDetails: { en: "Planning details & sources", ar: "تفاصيل التخطيط والمصادر", fr: "Détails & sources" },
  jrPlanningSummary: {
    en: "Confidence, limitations, costs, sources and the Journey Report",
    ar: "الموثوقية والقيود والتكاليف والمصادر وتقرير الرحلة",
    fr: "Fiabilité, limites, coûts, sources et rapport",
  },
  jrProtoNoticeTitle: { en: "Prototype journey — not verified information", ar: "رحلة تجريبية — ليست معلومات نهائية موثّقة", fr: "Parcours prototype — non vérifié définitivement" },
  jrSummaryKicker: { en: "Your journey", ar: "رحلتك", fr: "Votre parcours" },
  jrSummaryHeading: { en: "Your visit preferences", ar: "تفضيلات زيارتك", fr: "Vos préférences" },
  jrSummaryDest: { en: "Destination", ar: "الوجهة", fr: "Destination" },
  jrSummaryVisitor: { en: "Visitor category", ar: "فئة الزائر", fr: "Catégorie" },
  jrSummaryEntryClass: { en: "Entry price class", ar: "فئة تذكرة الدخول", fr: "Catégorie de billet" },
  jrSummaryDate: { en: "Visit date", ar: "تاريخ الزيارة", fr: "Date" },
  jrSummaryStart: { en: "Start time", ar: "وقت البداية", fr: "Départ" },
  jrSummaryAvail: { en: "Available time", ar: "الوقت المتاح", fr: "Temps disponible" },
  jrSummaryInterests: { en: "Interests", ar: "الاهتمامات", fr: "Intérêts" },
  jrSummaryBudget: { en: "Budget", ar: "الميزانية", fr: "Budget" },
  jrSelectedStops: { en: "Selected stops", ar: "المحطات المختارة", fr: "Étapes choisies" },
  jrPlannedTime: { en: "Planned time", ar: "المدة المخطّطة", fr: "Temps planifié" },
  jrRemainingTime: { en: "Remaining time", ar: "الوقت المتبقي", fr: "Temps restant" },
  jrNone: { en: "None", ar: "لا يوجد", fr: "Aucun" },
  jrVerifiedCosts: { en: "Verified planned costs", ar: "التكاليف الموثّقة المخطّطة", fr: "Coûts planifiés vérifiés" },
  jrNotYetConfirmed: { en: "Not yet confirmed", ar: "غير مؤكّدة بعد", fr: "Non confirmé" },
  jrNotFullTrip: { en: "Not a full-trip total", ar: "ليس إجمالي الرحلة الكامل", fr: "Pas le total complet du voyage" },
  jrSomeCostsUnconfirmed: { en: "some costs not yet confirmed", ar: "بعض التكاليف غير مؤكّدة بعد", fr: "certains coûts restent à confirmer" },
  jrEditPreferences: { en: "Edit Preferences", ar: "تعديل التفضيلات", fr: "Modifier mes préférences" },
  jrRouteOverview: { en: "Route overview", ar: "نظرة على المسار", fr: "Aperçu du parcours" },
  jrTimelineTab: { en: "Timeline", ar: "الجدول الزمني", fr: "Chronologie" },
  jrMapTab: { en: "Route Map", ar: "خريطة المسار", fr: "Carte" },
  jrHeritageTab: { en: "Heritage", ar: "التراث", fr: "Patrimoine" },
  jrJourneyStart: { en: "Journey start", ar: "بداية الرحلة", fr: "Départ" },

  // Journey top rail
  jrCurrentStart: { en: "Current / start", ar: "نقطة البداية", fr: "Départ actuel" },
  jrStartPrefix: { en: "Start", ar: "البداية", fr: "Départ" },
  jrEntryNotNumbered: { en: "entry point, not a numbered stop", ar: "نقطة دخول وليست محطة مرقّمة", fr: "point d'entrée, non numéroté" },
  jrNextVisit: { en: "Next visit", ar: "المحطة التالية", fr: "Prochaine visite" },
  jrNoVisitStop: { en: "No visit stop", ar: "لا توجد محطات", fr: "Aucune étape" },
  jrVisitWord: { en: "Visit", ar: "الزيارة", fr: "Visite" },
  jrOrderedProgression: { en: "Ordered progression", ar: "التسلسل المرتّب", fr: "Progression ordonnée" },
  jrNavRoute: { en: "Route", ar: "المسار", fr: "Parcours" },
  jrNavOrder: { en: "Order", ar: "الترتيب", fr: "Ordre" },
  jrNavDetails: { en: "Details", ar: "التفاصيل", fr: "Détails" },
  jrPetraEntryLabel: {
    en: "Petra Visitor Center / Main Trail",
    ar: "مركز زوار البترا / المسار الرئيسي",
    fr: "Centre des visiteurs de Pétra / Sentier principal",
  },

  // Route overview & schematic
  jrFromEntryHeading: { en: "From entry to each visit.", ar: "من المدخل إلى كل معلم.", fr: "De l'entrée à chaque étape." },
  jrJourneySequence: { en: "Journey sequence", ar: "تسلسل الرحلة", fr: "Séquence du parcours" },
  jrNotTurnByTurn: { en: "Not turn-by-turn navigation", ar: "ليس ملاحة ميدانية", fr: "Non un guidage GPS" },
  jrOrderNotGeo: { en: "Order, not geography", ar: "ترتيب زمني لا جغرافي", fr: "Ordre, non géographie" },
  jrEntryNotStop: { en: "Entry · not a stop", ar: "مدخل · غير مرقّم", fr: "Entrée · hors numéro" },
  jrAccessUnnumbered: { en: "Access · unnumbered", ar: "دخول · غير مرقّم", fr: "Accès · hors numéro" },
  jrTravel: { en: "Travel", ar: "انتقال", fr: "Trajet" },
  jrVisitStop: { en: "Visit stop", ar: "محطة زيارة", fr: "Étape de visite" },
  jrWalkSuffix: { en: "walk", ar: "مشي", fr: "de marche" },
  jrNumberedVisit: { en: "Numbered visit", ar: "محطة مرقّمة", fr: "Visite numérotée" },
  jrSelectedInspection: { en: "Selected for inspection", ar: "المحدَّد للاستعراض", fr: "Sélectionné pour inspection" },
  jrSchematicTitle: { en: "Schematic · order only", ar: "مخطط توضيحي · للترتيب فقط", fr: "Schéma · ordre uniquement" },
  jrSchematicBody: {
    en: "The line shows the order of your journey; it is not a geographic path or turn-by-turn navigation. Selecting a place inspects it; it does not indicate live position or progress.",
    ar: "يعرض الخط ترتيب محطات رحلتك فقط وليس مساراً جغرافياً أو ملاحة فورية. اختيار أي معلم يعرض تفاصيله ولا يمثّل موقعك المباشر.",
    fr: "La ligne montre l'ordre de votre parcours, non un tracé géographique ni un guidage en direct.",
  },
  jrScrollHintPrefix: { en: "Scroll the route sideways to follow all", ar: "اسحب المسار أفقياً لاستعراض جميع المحطات:", fr: "Faites défiler pour voir les" },
  jrScrollHintSuffix: { en: "stops.", ar: "محطات.", fr: "étapes." },
  jrNoVrPlacement: { en: "This stop has no VR placement yet", ar: "لا يوجد عرض VR لهذه المحطة بعد", fr: "Pas encore de vue VR pour cette étape" },
  jrViewInVR: { en: "View in 360° VR", ar: "عرض في VR 360°", fr: "Voir en VR 360°" },
  jrVrUnavailable: { en: "VR unavailable", ar: "VR غير متاح", fr: "VR indisponible" },

  // Inspector panel
  jrEntryStart: { en: "Entry · start", ar: "الدخول · البداية", fr: "Entrée · départ" },
  jrEntryNotStopLong: { en: "Journey entry · not numbered as a visit stop", ar: "مدخل الرحلة · غير محسوب كمحطة زيارة مرقّمة", fr: "Entrée du parcours · non comptée comme étape" },
  jrJourneyStartTime: { en: "Journey start", ar: "وقت بدء الرحلة", fr: "Début du parcours" },
  jrWaitAtEntry: { en: "Wait at entry for opening", ar: "انتظار عند المدخل للفتح", fr: "Attente à l'entrée" },
  jrAccessToFirst: { en: "Access to first visit", ar: "الوصول إلى أول محطة", fr: "Accès à la 1re étape" },
  jrAccessTransitLabel: { en: "Access / transit · unnumbered", ar: "دخول / عبور · غير مرقّم", fr: "Accès / transit · hors numéro" },
  jrToPrefix: { en: "To", ar: "إلى", fr: "Vers" },
  jrTransitNotice: {
    en: "Passed-through places are transit — no visit time or admission is added",
    ar: "الأماكن العابرة هي نقاط مرور فقط دون وقت زيارة أو رسوم إضافية",
    fr: "Les lieux traversés sont en transit — sans temps de visite ni tarif ajouté",
  },
  jrWalkingTime: { en: "Walking time", ar: "مدة المشي", fr: "Temps de marche" },
  jrWalkingConfidence: { en: "Walking-time confidence", ar: "موثوقية وقت المشي", fr: "Fiabilité du trajet" },
  jrPathLabel: { en: "Path", ar: "المسار", fr: "Chemin" },
  jrArriveLabel: { en: "Arrive", ar: "الوصول", fr: "Arrivée" },
  jrTravelBetween: { en: "Travel · between stops", ar: "انتقال · بين المحطات", fr: "Trajet · entre étapes" },
  jrFromToWord: { en: "to", ar: "إلى", fr: "vers" },
  jrViaTransit: { en: "Via (transit)", ar: "عبر (عبور)", fr: "Via (transit)" },
  jrDepartLabel: { en: "Depart", ar: "المغادرة", fr: "Départ" },
  jrVisitDuration: { en: "Visit duration", ar: "مدة الزيارة", fr: "Durée de visite" },
  jrTravelFromEntry: { en: "Travel from entry", ar: "المسافة من المدخل", fr: "Trajet depuis l'entrée" },
  jrTravelFromPrev: { en: "Travel from previous", ar: "المسافة من المحطة السابقة", fr: "Trajet depuis l'étape précédente" },
  jrWaitForOpening: { en: "Wait for opening", ar: "انتظار حتى الفتح", fr: "Attente d'ouverture" },
  jrMatchesLabel: { en: "Matches", ar: "يطابق اهتماماتك", fr: "Correspond à" },
  jrOpeningAccess: { en: "Opening access", ar: "حالة الدخول", fr: "Accès et horaires" },
  jrUnresolvedLocation: { en: "Unresolved location", ar: "موقع غير محدّد", fr: "Lieu non précisé" },

  // Ordered timeline & heritage story
  jrOrderedStopsSummary: {
    en: "Ordered stops · full schedule & access sources",
    ar: "المحطات المرتّبة · الجدول الكامل ومصادر الدخول",
    fr: "Étapes ordonnées · horaire complet & sources",
  },
  jrHeritageStory: { en: "Heritage story", ar: "القصة التراثية", fr: "Récit patrimonial" },
  jrContextBesideStop: { en: "Context belongs beside the stop.", ar: "السياق التاريخي بجانب كل معلم.", fr: "Le contexte accompagne chaque étape." },
  jrOpenHeritage: { en: "Open heritage story", ar: "افتح القصة التراثية", fr: "Ouvrir le récit" },
  jrCloseHeritage: { en: "Close heritage story", ar: "إغلاق القصة التراثية", fr: "Fermer le récit" },
  jrUnknownInterpretation: {
    en: "Verified interpretation for this stop has not yet been added.",
    ar: "لم يُضَف بعد تفسير موثّق رسمياً لهذه المحطة.",
    fr: "L'interprétation vérifiée pour cette étape n'est pas encore ajoutée.",
  },
  jrJourneyTimeline: { en: "Journey timeline", ar: "الجدول الزمني للرحلة", fr: "Chronologie du parcours" },
  jrSelectStop: { en: "Select this stop", ar: "اختر هذه المحطة", fr: "Sélectionner cette étape" },
  jrFromEntrySuffix: { en: "from entry", ar: "من المدخل", fr: "depuis l'entrée" },
  jrFromPrevSuffix: { en: "from previous stop", ar: "من المحطة السابقة", fr: "depuis l'étape précédente" },
  jrWalkPrefix: { en: "Walk", ar: "مشي", fr: "Marche" },
  jrViaWord: { en: "via", ar: "عبر", fr: "via" },
  jrSourcePrefix: { en: "Source:", ar: "المصدر:", fr: "Source :" },

  // VR & Map portal
  jrSameJourney: { en: "Same journey", ar: "نفس الرحلة", fr: "Même parcours" },
  jrImmersiveVR: { en: "Immersive VR", ar: "واقع افتراضي غامر", fr: "VR immersive" },
  jrExploreTitleA: { en: "Explore journey", ar: "استكشف رحلتك", fr: "Explorez votre parcours" },
  jrExploreTitleB: { en: "in 360° VR.", ar: "بواقع افتراضي 360°.", fr: "en VR 360°." },
  jrExploreBody: {
    en: "Step directly inside each monument with guided audio narration, Day/Sunset/Night lighting, and a live route map.",
    ar: "ادخل مباشرة إلى كل معلم مع سرد صوتي واضح وإضاءة نهار/غروب/ليل وخريطة مسار حية.",
    fr: "Entrez directement dans chaque monument avec narration guidée, ambiances Jour/Coucher/Nuit et carte en direct.",
  },
  jrVrWalkthroughUnavailable: { en: "VR walkthrough unavailable", ar: "جولة VR غير متاحة", fr: "Visite VR indisponible" },
  jrInspectOnMap: { en: "Inspect on map", ar: "عرض على الخريطة", fr: "Voir sur la carte" },
  jrCloseMapView: { en: "Close map view", ar: "إغلاق الخريطة", fr: "Fermer la carte" },
  jrJourneyMapHeading: { en: "Journey map", ar: "خريطة الرحلة", fr: "Carte du parcours" },
  jrLoadingMap: { en: "Loading map…", ar: "جارٍ تحميل الخريطة…", fr: "Chargement de la carte…" },
  jrMapUnavailable: {
    en: "Map locations are not available for the stops in this journey yet.",
    ar: "إحداثيات الخريطة غير متاحة لمحطات هذه الرحلة بعد.",
    fr: "Les positions sur la carte ne sont pas encore disponibles.",
  },
  jrMapError: {
    en: "The map could not be displayed. Your journey timeline is still complete.",
    ar: "تعذّر عرض الخريطة، لكن جدول رحلتك كامل ومتاح.",
    fr: "La carte n'a pas pu s'afficher. Votre chronologie reste complète.",
  },
  jrMapLegendOrder: { en: "Numbered stops follow your journey order", ar: "الأرقام تعكس ترتيب محطات رحلتك", fr: "Les numéros suivent l'ordre de votre parcours" },
  jrMapLegendVisual: { en: "Visual order line (not a real walking route)", ar: "خط بصري للترتيب فقط (ليس مسار مشي فعلي)", fr: "Ligne d'ordre visuelle (non un sentier réel)" },
  jrMapLegendVerified: { en: "Verified walking path", ar: "مسار مشي موثّق", fr: "Sentier vérifié" },
  jrMapLegendUnverified: { en: "Mapped path (not verified)", ar: "مسار مرسوم (غير موثّق)", fr: "Tracé non vérifié" },
  jrMapEntryNotDrawn: {
    en: "Visitor Center and its access path are not drawn: entry coordinates and exact walking geometry are not sourced.",
    ar: "لم يُرسَم مسار مركز الزوار لعدم توفر إحداثيات مشي دقيقة موثّقة.",
    fr: "Le sentier du centre des visiteurs n'est pas tracé faute de géométrie sourcée.",
  },

  // Notices & fallback messages
  jrProtoDemoBullet: {
    en: "Visit durations and walking times are prototype placeholders, not measured values. Do not rely on them for real visit planning.",
    ar: "مدد الزيارة وأوقات المشي هي قيم نموذجية أولية وليست قياسات ميدانية نهائية.",
    fr: "Les durées de visite et de marche sont des valeurs de prototype non mesurées.",
  },
  jrProtoHoursBullet: {
    en: "Opening hours have not been verified, so sites are not confirmed to be open.",
    ar: "ساعات الفتح لبعض المعالم غير مؤكدة بعد، لذا لا يُضمن فتحها بالكامل.",
    fr: "Les horaires n'ont pas été vérifiés ; l'ouverture n'est pas confirmée.",
  },
  jrReportUnavailable: {
    en: "A Journey Report is not available for this result.",
    ar: "تقرير الرحلة غير متاح لهذه النتيجة.",
    fr: "Le rapport de parcours n'est pas disponible.",
  },

  // Hotels page (/hotels)
  hotelsEyebrow: { en: "Stay near Petra", ar: "الإقامة قرب البترا", fr: "Séjourner près de Pétra" },
  hotelsTitle: { en: "Hotels around Petra", ar: "فنادق حول البترا", fr: "Hôtels autour de Pétra" },
  hotelsDesc: {
    en: "Verified Petra & Wadi Musa hotels that publish real guest ratings and indicative nightly price ranges online.",
    ar: "فنادق موثّقة في البترا ووادي موسى لها تقييمات حقيقية وأسعار منشورة على الإنترنت، مع إمكانية الترتيب حسب التقييم أو القرب من البوابة.",
    fr: "Hôtels vérifiés à Pétra et Wadi Moussa affichant des notes réelles et des fourchettes de prix par nuit.",
  },
  hotelsSortLabel: { en: "Sort hotels by", ar: "ترتيب الفنادق حسب", fr: "Trier les hôtels par" },
  hotelsSortRating: { en: "Highest rating", ar: "الأعلى تقييماً", fr: "Meilleure note" },
  hotelsSortProximity: { en: "Closest to Petra Gate", ar: "الأقرب لبوابة البترا", fr: "Plus proche de Pétra" },
  hotelsCountLabel: { en: "verified hotels", ar: "فندقاً موثّقاً", fr: "hôtels vérifiés" },
  hotelsPriceLabel: { en: "Nightly price", ar: "السعر لليلة", fr: "Prix par nuit" },
  hotelsPerNight: { en: "per night", ar: "لليلة", fr: "par nuit" },
  hotelsFromPetraGate: { en: "Distance to Petra Gate", ar: "البُعد عن بوابة البترا", fr: "Distance de l'entrée" },
  hotelsSourceNote: {
    en: "Sources: Booking.com · Kayak · Expedia · Indicative USD nightly rates vary by season, room type, and taxes.",
    ar: "المصادر: Booking.com · Kayak · Expedia · الأسعار التقريبية بالدولار تختلف حسب الموسم ونوع الغرفة والضرائب.",
    fr: "Sources : Booking.com · Kayak · Expedia · Tarifs indicatifs en USD variables selon la saison.",
  },
  hotelsCrossLinkRestaurants: {
    en: "Explore Petra Restaurants",
    ar: "تصفّح مطاعم البترا",
    fr: "Découvrir les restaurants de Pétra",
  },

  vrZoomIn: { en: "Zoom in", ar: "تكبير المشهد", fr: "Zoomer" },
  vrZoomOut: { en: "Zoom out", ar: "تصغير المشهد", fr: "Dézoomer" },
  vrStepForward: { en: "Forward (W)", ar: "تقدّم للأمام (W)", fr: "Avancer (W)" },
  vrStepLeft: { en: "Step left (A)", ar: "خطوة لليسار (A)", fr: "Pas à gauche (A)" },
  vrStepRight: { en: "Step right (D)", ar: "خطوة لليمين (D)", fr: "Pas à droite (D)" },
  vrStepBackward: { en: "Backward (S)", ar: "رجوع للخلف (S)", fr: "Reculer (S)" },
  jrArchFactsLabel: { en: "Architectural facts", ar: "حقائق معمارية", fr: "Repères architecturaux" },
  notFoundEyebrow: { en: "Not found", ar: "غير موجود", fr: "Introuvable" },
  notFoundTitle: { en: "This page isn't available", ar: "هذه الصفحة غير متاحة", fr: "Cette page n'est pas disponible" },
  notFoundDesc: {
    en: "The page may not exist, or the destination may not be supported yet.",
    ar: "قد تكون الصفحة غير موجودة أو أن الوجهة غير مدعومة بعد.",
    fr: "La page n'existe peut-être pas ou la destination n'est pas encore prise en charge.",
  },
  notFoundCta: { en: "View destinations", ar: "تصفّح الوجهات", fr: "Voir les destinations" },

  // Route customization
  jrCustomizeStops: { en: "Customize stops", ar: "تخصيص المعالم", fr: "Personnaliser les étapes" },
  jrCloseCustomizer: { en: "Done customizing", ar: "إنهاء التخصيص", fr: "Terminer" },
  jrCustomRouteBadge: { en: "Custom route", ar: "مسار مخصّص", fr: "Parcours personnalisé" },
  jrCustomizerTitle: {
    en: "Build your own stop order",
    ar: "اختر معالمك ورتّب مسارك بحرية",
    fr: "Composez librement votre parcours",
  },
  jrCustomizerDesc: {
    en: "Swap, add, remove, or reorder any of Petra's 14 landmarks — walking times and schedules recalculate automatically. The recommended route is never mandatory.",
    ar: "بدّل أو أضف أو احذف أو أعد ترتيب أي معلم من معالم البترا الـ 14 — وتُحدَّث أوقات المشي والجدول تلقائياً. المسار المقترح اختياري بالكامل.",
    fr: "Remplacez, ajoutez, supprimez ou réordonnez librement les 14 monuments de Pétra — les trajets et horaires se recalculent automatiquement.",
  },
  jrAddLandmarkHeading: { en: "Add another landmark", ar: "أضف معلماً آخر", fr: "Ajouter un monument" },
  jrAllStopsAdded: {
    en: "All 14 Petra landmarks are included in your route.",
    ar: "جميع معالم البترا الـ 14 مضافة حالياً إلى رحلتك.",
    fr: "Les 14 monuments de Pétra figurent déjà dans votre parcours.",
  },
  jrSwapLandmark: { en: "Swap landmark", ar: "تغيير المعلم", fr: "Changer de monument" },
  jrRemoveStop: { en: "Remove", ar: "حذف", fr: "Retirer" },
  jrMoveEarlier: { en: "Move earlier", ar: "تقديم للأعلى", fr: "Monter" },
  jrMoveLater: { en: "Move later", ar: "تأخير للأسفل", fr: "Descendre" },
  jrResetRoute: {
    en: "Reset to recommended route",
    ar: "إعادة المسار المقترح",
    fr: "Rétablir le parcours recommandé",
  },
  jrKeepOneStopHint: {
    en: "At least one landmark stays in your journey.",
    ar: "يجب الإبقاء على معلم واحد على الأقل في الرحلة.",
    fr: "Au moins un monument doit rester dans votre parcours.",
  },
  jrExceedsTimeNotice: {
    en: "This custom route exceeds your planned available time by",
    ar: "يتجاوز هذا المسار المخصّص الوقت المتاح الذي اخترته بمقدار",
    fr: "Ce parcours personnalisé dépasse votre temps disponible de",
  },
  jrManualSelectionReason: {
    en: "Selected manually by visitor.",
    ar: "تم اختياره يدوياً من قِبل الزائر.",
    fr: "Sélectionné manuellement par le visiteur.",
  },
  jrCustomPlannedTotal: { en: "Estimated total", ar: "المدة الإجمالية المقدّرة", fr: "Durée totale estimée" },

  // Journey hospitality link (hotels & restaurants)
  jrNavStayDining: { en: "Stay & Dining", ar: "الفندق والمطعم", fr: "Hôtel & Restaurant" },
  jrHospitalityEyebrow: { en: "Stay & dining", ar: "الإقامة والمأكولات", fr: "Séjour & gastronomie" },
  jrHospitalityHeading: {
    en: "Hotel & restaurant in your journey.",
    ar: "الفندق والمطعم في رحلتك.",
    fr: "Hôtel et restaurant de votre parcours.",
  },
  jrHospitalityDesc: {
    en: "Link a verified Petra hotel and restaurant directly to your itinerary — swap or clear either choice anytime.",
    ar: "اربط فندقاً ومطعماً موثّقاً في البترا مباشرةً برحلتك — ويمكنك التغيير أو الإلغاء في أي وقت.",
    fr: "Associez directement un hôtel et un restaurant vérifiés à votre parcours — modifiables à tout moment.",
  },
  jrSelectedHotel: { en: "Selected hotel", ar: "الفندق المختار", fr: "Hôtel sélectionné" },
  jrSelectedRestaurant: { en: "Selected restaurant", ar: "المطعم المختار", fr: "Restaurant sélectionné" },
  jrChangeHotel: { en: "Change hotel", ar: "تغيير الفندق", fr: "Changer d'hôtel" },
  jrChangeRestaurant: { en: "Change restaurant", ar: "تغيير المطعم", fr: "Changer de restaurant" },
  jrNoHotelSelected: { en: "No hotel selected", ar: "لم يُحدَّد فندق بعد", fr: "Aucun hôtel sélectionné" },
  jrNoRestaurantSelected: { en: "No restaurant selected", ar: "لم يُحدَّد مطعم بعد", fr: "Aucun restaurant sélectionné" },
  jrBrowseAllHotels: { en: "Browse all hotels", ar: "عرض جميع الفنادق", fr: "Voir tous les hôtels" },
  jrBrowseAllRestaurants: { en: "Browse all restaurants", ar: "عرض جميع المطاعم", fr: "Voir tous les restaurants" },
  selectForJourney: { en: "Select for Journey", ar: "اختر للرحلة", fr: "Choisir pour le parcours" },
  selectedForJourney: { en: "Selected for Journey", ar: "مختار للرحلة", fr: "Ajouté au parcours" },
  returnToJourney: { en: "Return to your journey", ar: "العودة إلى رحلتك", fr: "Retour à votre parcours" },
  jrClearSelection: { en: "Remove from journey", ar: "إزالة من الرحلة", fr: "Retirer du parcours" },
  jrSummaryHotel: { en: "Hotel", ar: "الفندق", fr: "Hôtel" },
  jrSummaryRestaurant: { en: "Restaurant", ar: "المطعم", fr: "Restaurant" },
  jrSummaryEvents: { en: "Optional events", ar: "الفعاليات الاختيارية", fr: "Événements optionnels" },
  jrSummaryRouteMode: { en: "Route mode", ar: "وضع المسار", fr: "Mode d'itinéraire" },

  // Optional landmark events & concerts
  jrNavEvents: { en: "Events", ar: "الفعاليات", fr: "Événements" },
  jrEventsEyebrow: { en: "Optional · events & shows", ar: "اختياري · حفلات وفعاليات", fr: "Optionnel · spectacles & événements" },
  jrEventsHeading: {
    en: "Events & shows at Petra landmarks.",
    ar: "الحفلات والفعاليات عند معالم البترا.",
    fr: "Événements et spectacles à Pétra.",
  },
  jrEventsDesc: {
    en: "All events are completely optional and never added automatically. Verify ticket availability with official operators before your visit.",
    ar: "جميع الفعاليات والحفلات اختيارية بالكامل ولا تُضاف تلقائياً. تحقّق من التذاكر والمواعيد عبر الجهات الرسمية قبل الزيارة.",
    fr: "Tous les événements sont entièrement optionnels. Vérifiez la disponibilité des billets auprès des opérateurs officiels.",
  },
  jrOptionalBadge: { en: "Optional", ar: "اختياري", fr: "Optionnel" },
  jrEventAddOptional: { en: "Add to Journey (Optional)", ar: "أضف للرحلة (اختياري)", fr: "Ajouter au parcours (optionnel)" },
  jrEventAdded: { en: "Added to Journey", ar: "مضاف للرحلة", fr: "Ajouté au parcours" },
  jrEventAvailableOnDate: { en: "Runs on your visit date", ar: "متاح في تاريخ زيارتك", fr: "Disponible à votre date" },
  jrEventUnavailableDay: { en: "Not scheduled on this weekday (Sun–Thu)", ar: "لا يُقام في هذا اليوم (الأحد–الخميس)", fr: "Non programmé ce jour (dim–jeu)" },
  jrEventSeasonal: { en: "Seasonal — check PDTRA calendar", ar: "موسمي — راجع جدول سلطة البترا", fr: "Saisonnier — vérifier le calendrier PDTRA" },
  jrEventAtLandmark: { en: "Optional event at this landmark", ar: "فعالية اختيارية في هذا المعلم", fr: "Événement optionnel sur ce monument" },
  jrEventScheduleLabel: { en: "Schedule", ar: "الأيام", fr: "Jours" },
  jrEventTimeLabel: { en: "Time", ar: "الوقت", fr: "Horaire" },
  jrEventSeparateTicket: { en: "Separate ticket", ar: "تذكرة منفصلة", fr: "Billet séparé" },
  jrEventLinkedStop: { en: "Linked landmark", ar: "المعلم المرتبط", fr: "Monument associé" },
  jrEventRegionalVenue: { en: "Little Petra / PDTRA zone", ar: "البترا الصغيرة / منطقة PDTRA", fr: "Petite Pétra / zone PDTRA" },

  // Currency switcher & indicative rate disclosures
  currencyLabel: { en: "Currency", ar: "العملة", fr: "Devise" },
  currencyIndicativeNote: {
    en: "Indicative conversion using Central Bank of Jordan reference rates; official Petra entry tickets are settled in JOD.",
    ar: "تحويل تقريبي وفق أسعار الصرف المرجعية للبنك المركزي الأردني؛ تُسدَّد تذاكر دخول البترا الرسمية بالدينار الأردني.",
    fr: "Conversion indicative selon les taux de référence de la Banque centrale de Jordanie ; les billets officiels se paient en JOD.",
  },
  jrEventPriceLabel: { en: "Ticket price", ar: "سعر التذكرة", fr: "Prix du billet" },

  // Journey utility bar (Print / PDF, Copy Link, Save & Compare)
  jrPrintPdf: { en: "Print / Save PDF", ar: "طباعة / حفظ PDF", fr: "Imprimer / PDF" },
  jrCopyLink: { en: "Copy journey link", ar: "نسخ رابط الرحلة", fr: "Copier le lien" },
  jrLinkCopied: { en: "Link copied", ar: "تم نسخ الرابط", fr: "Lien copié" },
  jrSaveJourney: { en: "Save journey", ar: "حفظ الرحلة", fr: "Enregistrer" },
  jrSavedJourneyDone: { en: "Saved", ar: "تم الحفظ", fr: "Enregistré" },
  jrSavedJourneys: { en: "Saved journeys", ar: "رحلاتي المحفوظة", fr: "Parcours enregistrés" },
  jrSavedJourneysEmpty: {
    en: "No saved journeys yet. Save a customized plan to compare it later.",
    ar: "لا توجد رحلات محفوظة بعد. احفظ أي مسار لمقارنته والعودة إليه لاحقاً.",
    fr: "Aucun parcours enregistré pour le moment.",
  },
  jrOpenSaved: { en: "Open", ar: "فتح", fr: "Ouvrir" },
  jrDeleteSaved: { en: "Delete", ar: "حذف", fr: "Supprimer" },
  jrStopsWord: { en: "stops", ar: "محطات", fr: "étapes" },

  // Physical effort advisory
  jrEffortTitle: { en: "High physical effort on this route", ar: "جهد بدني مرتفع في هذا المسار", fr: "Effort physique élevé sur ce parcours" },
  jrEffortMonastery: {
    en: "Includes Ad-Deir (+800 rock-cut steps).",
    ar: "يتضمن الدير (+800 درجة حجرية).",
    fr: "Inclut Ad-Deir (+800 marches taillées).",
  },
  jrEffortHighPlace: {
    en: "Includes High Place of Sacrifice (steep summit climb).",
    ar: "يتضمن المذبح (صعود جبلي منحدر).",
    fr: "Inclut le Haut-Lieu du Sacrifice (montée escarpée).",
  },
  jrEffortAdvice: {
    en: "Bring plenty of water, sun protection, and sturdy walking shoes.",
    ar: "يُنصح بحمل كمية كافية من الماء، وواقي شمس، وحذاء مشي مريح.",
    fr: "Prévoyez suffisamment d'eau, une protection solaire et de bonnes chaussures.",
  },

  // 1-click sample demo journey & empty state
  jrTrySampleCta: {
    en: "Try Sample Full-Day Petra Journey",
    ar: "جرّب رحلة البترا الكاملة فوراً",
    fr: "Essayer une journée type à Pétra",
  },
  jrEmptyMissingTitle: { en: "No preferences yet", ar: "لا توجد تفضيلات بعد", fr: "Aucune préférence définie" },
  jrEmptyInvalidTitle: { en: "Your preferences are incomplete", ar: "بيانات رحلتك غير مكتملة", fr: "Vos préférences sont incomplètes" },
  jrEmptyMissingDesc: {
    en: "Start in the Journey Planner and tell ATHAR about your visit — or preview a ready full-day Petra journey immediately.",
    ar: "ابدأ في مخطّط الرحلة وأخبر أثر بتفاصيل زيارتك — أو افتح رحلة البترا الكاملة الجاهزة فوراً.",
    fr: "Commencez dans le planificateur — ou découvrez directement une journée complète prête à l'emploi.",
  },
  jrEmptyInvalidDesc: {
    en: "Some of the visit details we received are missing or invalid. Return to the Journey Planner to review them.",
    ar: "بعض تفاصيل الزيارة غير مكتملة أو غير صالحة. عد إلى مخطّط الرحلة لمراجعتها.",
    fr: "Certains détails reçus sont manquants ou invalides. Revenez au planificateur pour les corriger.",
  },
  jrGoPlanner: { en: "Go to the Journey Planner", ar: "الانتقال إلى مخطّط الرحلة", fr: "Aller au planificateur" },

  // Nationality ticket pricing & eligibility questions (EN / AR / FR)
  planVerifiedTicketPrefix: {
    en: "Official Petra entry ticket for your category:",
    ar: "سعر تذكرة دخول البترا الرسمية لفئتك:",
    fr: "Billet d'entrée officiel de Pétra pour votre catégorie :",
  },
  planTicketChildrenFree: {
    en: "Children under 12 enter free during daytime.",
    ar: "الأطفال دون 12 عاماً دخولهم مجاني نهاراً.",
    fr: "Entrée gratuite pour les enfants de moins de 12 ans en journée.",
  },
  planAmbiguousTicketNotice: {
    en: "More than one official Petra pricing category may apply to your answers. Verify your exact class at the Visitor Center.",
    ar: "قد تنطبق أكثر من فئة تسعير رسمية على إجاباتك. تحقّق من فئتك الدقيقة عند مركز زوار البترا.",
    fr: "Plusieurs catégories officielles peuvent s'appliquer. Vérifiez votre tarif exact au centre des visiteurs.",
  },
  planNeedsInfoTicketNotice: {
    en: "Answer the questions above to confirm your official Petra entry ticket price.",
    ar: "أجب عن الأسئلة أعلاه لتحديد سعر تذكرة دخول البترا الرسمية الخاص بك.",
    fr: "Répondez aux questions ci-dessus pour connaître votre tarif officiel d'entrée.",
  },
  eligQ_residentInJordan: {
    en: "Are you a resident of Jordan?",
    ar: "هل أنت مقيم في الأردن؟",
    fr: "Résidez-vous en Jordanie ?",
  },
  eligHint_residentInJordan: {
    en: "Non-Jordanians holding a valid Jordanian residency card are priced as residents (10 JOD).",
    ar: "غير الأردنيين حاملي بطاقة إقامة سارية في الأردن يُعاملون كفئة مقيم (10 د.أ).",
    fr: "Les non-Jordaniens titulaires d'une carte de résidence bénéficient du tarif résident (10 JOD).",
  },
  eligQ_temporaryPassportHolder: {
    en: "Are you visiting on a temporary Jordanian passport?",
    ar: "هل تزور بجواز سفر أردني مؤقت؟",
    fr: "Visitez-vous avec un passeport jordanien temporaire ?",
  },
  eligQ_arabNationality: {
    en: "Are you a national of an Arab country?",
    ar: "هل تحمل جنسية إحدى الدول العربية؟",
    fr: "Êtes-vous ressortissant d'un pays arabe ?",
  },
  eligQ_staysOvernightInJordan: {
    en: "Will you stay at least one night in Jordan on this trip?",
    ar: "هل ستقيم ليلة واحدة على الأقل في الأردن خلال هذه الرحلة؟",
    fr: "Séjournerez-vous au moins une nuit en Jordanie durant ce voyage ?",
  },
  eligHint_staysOvernightInJordan: {
    en: "Only whether you stay overnight matters — 50 JOD overnight vs. 90 JOD day visit.",
    ar: "المهم فقط وجود مبيت في الأردن — 50 د.أ مع مبيت مقابل 90 د.أ لزيارة اليوم الواحد.",
    fr: "Seule la nuitée compte — 50 JOD avec nuitée contre 90 JOD à la journée.",
  },

  // Budget alerts, spin-free input & JOD reference
  budgetBelowTicketTitle: {
    en: "Entered budget is below ticket cost",
    ar: "الميزانية المدخلة أقل من تكلفة التذاكر",
    fr: "Le budget saisi est inférieur au prix des billets",
  },
  budgetShortfallEntered: { en: "Entered budget", ar: "الميزانية المدخلة", fr: "Budget saisi" },
  budgetShortfallRequired: { en: "Required tickets", ar: "التكلفة المطلوبة للتذاكر", fr: "Billets requis" },
  budgetShortfallDiff: { en: "Shortfall", ar: "الفرق المطلوب", fr: "Manque" },
  budgetJodEquivalent: { en: "Equivalent in JOD", ar: "المقابل بالدينار الأردني", fr: "Équivalent en JOD" },
  budgetAdjustHint: {
    en: "Increase your budget or adjust optional paid events to cover ticket fees.",
    ar: "ارفع الميزانية أو عدّل الفعاليات المدفوعة الاختيارية لتغطية تكلفة التذاكر.",
    fr: "Augmentez votre budget ou ajustez les événements payants optionnels.",
  },

  // Per-landmark tickets & direct hospitality/booking buttons
  jrTicketLabel: { en: "Ticket", ar: "التذكرة", fr: "Billet" },
  jrNoTicketRequired: { en: "No ticket required", ar: "لا يتطلب تذكرة", fr: "Sans billet" },
  jrChooseHotelBtn: { en: "Choose Hotel", ar: "اختر الفندق", fr: "Choisir un hôtel" },
  jrChooseRestaurantBtn: { en: "Choose Restaurant", ar: "اختر المطعم", fr: "Choisir un restaurant" },
  jrBookNow: { en: "Book Now", ar: "احجز الآن", fr: "Réserver" },
  jrComingSoon: { en: "Coming Soon", ar: "قريباً", fr: "Bientôt" },

  // Restaurants page (/restaurants)
  restaurantsEyebrow: { en: "Dining in Petra", ar: "المأكولات في البترا", fr: "Restauration à Pétra" },
  restaurantsTitle: { en: "Restaurants in & around Petra", ar: "مطاعم داخل وحول البترا", fr: "Restaurants à Pétra et environs" },
  restaurantsDesc: {
    en: "Top-reviewed dining spots in Wadi Musa and inside Petra, showing verified ratings, cuisine type, and direct Google Maps links.",
    ar: "أبرز المطاعم داخل البترا وفي وادي موسى مع التقييم الحقيقي ونوع الطعام المقدّم وموقع كل مطعم على خرائط جوجل.",
    fr: "Meilleures tables à Wadi Moussa et dans Pétra avec note vérifiée, type de cuisine et lien Google Maps.",
  },
  restaurantsCountLabel: { en: "verified restaurants", ar: "مطعماً موثّقاً", fr: "restaurants vérifiés" },
  restaurantsCuisineLabel: { en: "Cuisine", ar: "نوع الطعام", fr: "Cuisine" },
  restaurantsRatingLabel: { en: "Rating", ar: "التقييم", fr: "Note" },
  restaurantsSourceNote: {
    en: "Sources: Google Reviews · TripAdvisor · Trip.com",
    ar: "المصادر: تقييمات Google · TripAdvisor · Trip.com",
    fr: "Sources : Avis Google · TripAdvisor · Trip.com",
  },
  restaurantsCrossLinkHotels: {
    en: "Explore Petra Hotels",
    ar: "تصفّح فنادق البترا",
    fr: "Découvrir les hôtels de Pétra",
  },
} as const satisfies Record<string, LocalizedText>;

export type UIStringKey = keyof typeof UI_STRINGS;

export function t(locale: Locale, key: UIStringKey): string {
  return UI_STRINGS[key][locale] ?? UI_STRINGS[key].en;
}

export const PETRA_POI_I18N: Record<POIId, PoiI18nEntry> = {
  "petra-siq": {
    name: { en: "Al-Siq", ar: "السيق", fr: "Le Sîq" },
    facts: {
      height: { en: "1.2 km · 80 m walls", ar: "1.2 كم · جدران 80 م", fr: "1,2 km · parois 80 m" },
      era: { en: "Natural gorge", ar: "صدع طبيعي", fr: "Gorge naturelle" },
      style: { en: "Ceremonial entrance", ar: "المدخل التاريخي", fr: "Entrée cérémonielle" },
    },
    voiceStory: {
      en: "Welcome to the Siq, Petra's dramatic natural entrance carved through towering rose-red sandstone cliffs up to eighty meters high. For centuries, Nabataean caravans followed the ancient stone-paved floor past rock-cut water channels toward the sudden reveal of the Treasury.",
      ar: "أهلاً بك في السيق، المدخل الطبيعي المهيب إلى البترا بين جدران من الحجر الرملي الوردي يصل ارتفاعها إلى ثمانين متراً. على مر القرون، سارت قوافل الأنباط فوق أرضيته المرصوفة بالحجارة بمحاذاة قنوات المياه المنحوتة بالصخر حتى تنكشف الخزنة فجأة أمام الأنظار.",
      fr: "Bienvenue dans le Sîq, l'entrée naturelle spectaculaire de Pétra creusée dans des falaises de grès rose atteignant quatre-vingts mètres de hauteur. Pendant des siècles, les caravanes nabatéennes suivirent ce sol dallé antique le long des canaux d'eau taillés dans la roche avant l'apparition soudaine du Trésor.",
    },
  },
  "petra-treasury": {
    name: { en: "Al-Khazneh (The Treasury)", ar: "الخزنة", fr: "Le Khazneh (Le Trésor)" },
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
    name: { en: "Ad-Deir (The Monastery)", ar: "الدير", fr: "Le Deir (Le Monastère)" },
    facts: {
      height: { en: "~47 × 48 m facade", ar: "واجهة ~47 × 48 م", fr: "Façade ~47 × 48 m" },
      era: { en: "1st–2nd c. CE", ar: "القرن 1–2 م", fr: "Ier–IIe s. apr. J.-C." },
      style: { en: "Nabataean monumental", ar: "نبطي ضخم", fr: "Monumental nabatéen" },
    },
    voiceStory: {
      en: "High atop a mountain plateau after climbing over eight hundred rock-cut steps awaits Ad-Deir, the Monastery. Nearly forty-seven meters wide and forty-eight meters high, it surpasses even the Treasury in sheer monumental scale and opens onto sweeping views of Wadi Araba.",
      ar: "فوق هضبة جبلية شاهقة بعد أكثر من ثمانمئة درجة حجرية، يظهر الدير بعرض يبلغ نحو سبعة وأربعين متراً وارتفاع ثمانية وأربعين متراً. إنه أضخم من الخزنة حجماً، ويطل من الأعلى على مشهد بانورامي ساحر لوادي عربة.",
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
      ar: "يُعدّ قصر البنت أحد المعابد القليلة المبنية بالحجارة الحرة وليس بالنحت الصخري في قلب البترا. استخدم الأنباط عوارض خشبية مرنة داخل جدرانه لتقاوم الزلازل، مما ساعده على الصمود لآلاف السنين.",
      fr: "Qasr al-Bint est l'un des rares monuments bâtis en pierre de taille encore debout au cœur de Pétra. Érigé comme grand sanctuaire nabatéen, son ingénieux chaînage en bois lui permit de résister aux séismes pendant des millénaires.",
    },
  },
  "petra-royal-tombs": {
    name: { en: "Royal Tombs", ar: "المقابر الملكية", fr: "Les Tombeaux royaux" },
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
    name: { en: "The Theatre", ar: "المسرح النبطي", fr: "Le Théâtre" },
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
    name: { en: "High Place of Sacrifice", ar: "المذبح", fr: "Le Haut-Lieu du Sacrifice" },
    facts: {
      height: { en: "~1,055 m ASL", ar: "ارتفاع ~1,055 م", fr: "Altitude ~1 055 m" },
      era: { en: "Nabataean era", ar: "العصر النبطي", fr: "Époque nabatéenne" },
      style: { en: "Open-air altar", ar: "مذبح مكشوف", fr: "Autel à ciel ouvert" },
    },
    voiceStory: {
      en: "Perched atop Jabal al-Madhbah, the High Place of Sacrifice features a rock-cut ceremonial altar, sacred drainage channels, and twin obelisks sculpted from the summit bedrock. From here, Petra's entire sandstone basin unfolds in three hundred and sixty degrees.",
      ar: "على قمة جبل المذبح يتربّع المذبح العالي بمنصته الحجرية وقنواته المقدسة والمسلتين المنحوتتين من صخر القمة. ومن هذا المرتفع تنكشف البترا كاملةً في مشهد بانورامي لا يُنسى.",
      fr: "Perché au sommet du djebel al-Madhbah, le Haut-Lieu du Sacrifice présente un autel cérémoniel taillé dans le roc et deux obélisques sacrés. De là, l'ensemble du bassin gréseux de Pétra se dévoile à trois cent soixante degrés.",
    },
  },
  "petra-colonnaded-street": {
    name: { en: "Colonnaded Street", ar: "الشارع المعمد", fr: "La Rue à colonnades" },
    facts: {
      height: { en: "6 m wide avenue", ar: "جادة بعرض 6 م", fr: "Avenue de 6 m" },
      era: { en: "Roman refurbishment", ar: "تجديد روماني", fr: "Époque romaine" },
      style: { en: "Civic boulevard", ar: "شارع تجاري ومدني", fr: "Boulevard civique" },
    },
    voiceStory: {
      en: "The Colonnaded Street formed Petra's bustling civic heart, lined with shops, temples, and monumental stone paving refurbished during the Roman annexation. Ahead stands the triple-arched Temenos Gate marking the sacred threshold toward Qasr al-Bint.",
      ar: "شكّل الشارع المعمد القلب التجاري والمدني النابض للبترا، تحفّه الأعمدة والأسواق والأرضية الحجرية الملساء التي جُددت في العهد الروماني. وفي نهايته تقف البوابة ذات الأقواس الثلاثة التي تقود نحو قصر البنت.",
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
    name: { en: "Temple of the Winged Lions", ar: "معبد الأسود المجنحة", fr: "Le Temple des Lions ailés" },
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
    name: { en: "The Petra Museum", ar: "متحف البترا", fr: "Le Musée de Pétra" },
    facts: {
      height: { en: "280+ artifacts", ar: "+280 قطعة أثرية", fr: "+280 artefacts" },
      era: { en: "Opened 2019", ar: "افتُتح 2019", fr: "Ouvert en 2019" },
      style: { en: "Modern gallery", ar: "متحف حديث", fr: "Galerie moderne" },
    },
    voiceStory: {
      en: "Beside the Visitor Center, the Petra Museum brings centuries of Nabataean engineering, trade routes, jewelry, and water mastery to life through curated archaeological artifacts from across the valley.",
      ar: "بجوار مركز الزوار يعرض متحف البترا مئات القطع الأثرية النادرة التي تحكي قصة الهندسة المائية والتجارة الدولية والفنون النبطية عبر العصور.",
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
    detail: { en: "Rock-cut gravity aqueducts once carried fresh spring water from Wadi Moussa into the ancient city.", ar: "أقنية حجرية منحوتة كانت تنقل مياه الينابيع العذبة بالجاذبية من وادي موسى إلى قلب المدينة.", fr: "Aqueducs taillés dans la roche acheminant l'eau de source de Wadi Moussa vers la cité." },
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
    detail: { en: "From this summit plateau, Petra's entire rose-sandstone basin unfolds below.", ar: "من هذه القمة تنكشف كامل تضاريس وحوض البترا الوردي بالأسفل.", fr: "Depuis ce plateau, tout le bassin gréseux rose de Pétra se déploie en contrebas." },
  },
  "cs-gate": {
    title: { en: "Temenos Archway Gate", ar: "بوابة التيمينوس المقوسة", fr: "Porte du Téménos" },
    detail: { en: "The triple-bay triumphal arch marks the sacred entrance toward Qasr al-Bint.", ar: "قوس نصر ثلاثي الفتحات يحدّد المدخل المقدس نحو قصر البنت.", fr: "L'arc triomphal à triple baie marque l'entrée sacrée vers Qasr al-Bint." },
  },
  "cs-columns": {
    title: { en: "Civic Boulevard Columns", ar: "أعمدة الجادة المدنية", fr: "Colonnes du boulevard civique" },
    detail: { en: "Refurbished during the Roman annexation as Petra's bustling commercial thoroughfare.", ar: "جُددت في العهد الروماني لتصبح الجادة التجارية الرئيسية للبترا.", fr: "Restaurées à l'époque romaine pour la grande artère commerçante de la cité." },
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
  "qasr-facade": {
    title: { en: "Freestanding Temple Arch", ar: "قوس المعبد المستقل", fr: "Arche du temple isolé" },
    detail: { en: "Rising roughly 23 meters from its stepped podium, Qasr al-Bint is Petra's largest surviving freestanding Nabataean temple.", ar: "يرتفع قصر البنت نحو 23 متراً فوق منصته المدرجة، وهو أكبر معبد نبطي مستقل ما زال قائماً في البترا.", fr: "Élevé d'environ 23 mètres sur son podium à degrés, Qasr al-Bint est le plus grand temple nabatéen isolé encore debout." },
  },
  "qasr-altar": {
    title: { en: "Sacred Temenos Plaza", ar: "ساحة التيمينوس المقدسة", fr: "Esplanade du Téménos" },
    detail: { en: "Worshippers gathered in the open paved courtyard before the grand steps while priests entered the inner sanctuary.", ar: "كان المصلون يجتمعون في الساحة المكشوفة المرصوفة أمام الدرج بينما يدخل الكهنة إلى قدس الأقداس الداخلي.", fr: "Les fidèles se rassemblaient sur le parvis dallé devant les marches tandis que les prêtres pénétraient dans le sanctuaire." },
  },
  "qasr-sanctuary": {
    title: { en: "Temenos Gate Corridor", ar: "ممر بوابة التيمينوس", fr: "Allée de la porte du Téménos" },
    detail: { en: "Look back along the ancient paved walkway leading straight toward the triple-bay Temenos Gate and Colonnaded Street.", ar: "استدر للخلف عبر الممر الحجري المرصوف المؤدي مباشرة إلى البوابة ذات الأقواس الثلاثة والشارع المعمد.", fr: "Regardez en arrière le long de la voie dallée menant directement à la porte triple du Téménos et à la rue à colonnades." },
  },
  "obelisk-pyramids": {
    title: { en: "Four Carved Obelisks", ar: "المسلات الأربع المنحوتة", fr: "Quatre obélisques sculptés" },
    detail: { en: "Four tall tapered pyramidal obelisks crown the upper facade, likely honoring members of a prominent Nabataean family.", ar: "أربع مسلات هرمية شاهقة تتوّج الواجهة العلوية، ويُرجّح أنها ترمز لأفراد عائلة نبطية مرموقة.", fr: "Quatre hauts obélisques pyramidaux couronnent la façade supérieure, honorant probablement les membres d'une grande famille nabatéenne." },
  },
  "obelisk-triclinium": {
    title: { en: "Bab as-Siq Triclinium", ar: "قاعة طعام باب السيق", fr: "Triclinium de Bab as-Sîq" },
    detail: { en: "Directly beneath the tomb lies a carved banquet hall once used for annual funerary feasts honoring the deceased.", ar: "تقع أسفل القبر مباشرة صالة منحوتة كانت مخصصة للولائم التكريمية السنوية إحياءً لذكرى الموتى.", fr: "Sous la tombe s'ouvre une salle de banquet rupestre jadis dédiée aux repas commémoratifs annuels." },
  },
  "obelisk-approach": {
    title: { en: "Bab as-Siq Approach Trail", ar: "مسار باب السيق", fr: "Sentier d'accès de Bab as-Sîq" },
    detail: { en: "Turn along the outer sandstone corridor connecting the Visitor Center, Djinn Blocks, and entrance of the Siq.", ar: "يمتد الممر الصخري الخارجي ليربط مركز الزوار بصخور الجن ومدخل السيق الرئيسي.", fr: "Le corridor extérieur en grès relie le centre des visiteurs, les Blocs des Djinns et l'entrée du Sîq." },
  },
  "djinn-monoliths": {
    title: { en: "Freestanding Rock Cubes", ar: "المكعبات الصخرية المستقلة", fr: "Cubes monolithiques isolés" },
    detail: { en: "Massive square monuments detached completely from the cliffside by early Nabataean stonecutters along Bab as-Siq.", ar: "نصب حجرية مربعة ضخمة فصلها النحاتون الأنباط بالكامل عن الجبل في بدايات نشأة البترا على طريق باب السيق.", fr: "Monuments carrés massifs entièrement détachés de la falaise par les premiers sculpteurs nabatéens à Bab as-Sîq." },
  },
  "djinn-carving": {
    title: { en: "Stepped Pilaster Trim", ar: "الزخارف والأعمدة المسطحة", fr: "Pilastres et corniches à degrés" },
    detail: { en: "Simple weathered vertical pilasters and horizontal cornices mark one of Petra's earliest monumental funerary styles.", ar: "تميّزها أعمدة جدارية بسيطة وإفريز علوي متدرج تمثل أحد أقدم الطرز الجنائزية النبطية في البترا.", fr: "Des pilastres verticaux sobres et une corniche horizontale marquent l'un des plus anciens styles funéraires de Pétra." },
  },
  "djinn-valley": {
    title: { en: "Outer Wadi Trail", ar: "مسار الوادي الخارجي", fr: "Sentier extérieur du wadi" },
    detail: { en: "Follow the stone-bordered path curving eastward back toward the museum trailhead or onward to the Obelisk Tomb.", ar: "ينعطف المسار المحدد بالحجارة شرقاً نحو بداية الطريق عند المتحف أو مواصلة السير إلى قبر المسلات.", fr: "Le sentier bordé de pierres serpente vers le musée ou se poursuit jusqu'à la Tombe des Obélisques." },
  },
  "wl-sanctuary": {
    title: { en: "Inner Cella & Altar", ar: "قدس الأقداس والمذبح", fr: "Cella intérieure et autel" },
    detail: { en: "The raised sanctuary podium stood inside a richly decorated 1st-century CE temple overlooking Petra's civic center.", ar: "تتوسط المنصة المرتفعة معبداً مزيّناً يعود للقرن الأول الميلادي ويطل على قلب البترا المدني.", fr: "Le podium surélevé occupait un temple richement orné du Ier siècle apr. J.-C. dominant le centre antique." },
  },
  "wl-capitals": {
    title: { en: "Winged Lion Columns", ar: "تيجان الأسود المجنحة", fr: "Chapiteaux aux lions ailés" },
    detail: { en: "Named after sculpted winged felines discovered crowning the column capitals, alongside painted plaster and artisan workshops.", ar: "استمد المعبد اسمه من تماثيل الأسود المجنحة المنحوتة على تيجان أعمدته إلى جانب الجص الملوّن وورش الحرفيين.", fr: "Le temple doit son nom aux félins ailés sculptés sur ses chapiteaux, découverts avec des enduits peints et des ateliers." },
  },
  "wl-vista": {
    title: { en: "Colonnaded Basin Panorama", ar: "إطلالة الشارع المعمد", fr: "Panorama sur le bassin antique" },
    detail: { en: "From this northern ridge, gaze across the Colonnaded Street and Great Temple complex on the canyon floor below.", ar: "من هذه التلة الشمالية تنكشف إطلالة واسعة على الشارع المعمد ومجمع المعبد الكبير أسفل الوادي.", fr: "Depuis cette crête nord s'ouvre un panorama sur la rue à colonnades et le Grand Temple en contrebas." },
  },
  "museum-galleries": {
    title: { en: "Curated Heritage Galleries", ar: "قاعات العرض المتحفية", fr: "Galeries du patrimoine" },
    detail: { en: "Opened in 2019 beside the Visitor Center, the museum showcases more than 280 archaeological artifacts from Petra.", ar: "افتُتح المتحف عام 2019 بجانب مركز الزوار ويعرض أكثر من 280 قطعة أثرية موثقة من البترا.", fr: "Ouvert en 2019 près du centre des visiteurs, le musée expose plus de 280 artefacts archéologiques de Pétra." },
  },
  "museum-hydraulics": {
    title: { en: "Trade & Water Story", ar: "الهندسة المائية والتجارة", fr: "Eau et routes caravanières" },
    detail: { en: "Displays trace Nabataean hydraulic engineering, caravan trade networks, and everyday life in the ancient capital.", ar: "تروي المعروضات عبقرية الأنباط في إدارة المياه وشبكات القوافل التجارية وتفاصيل الحياة اليومية في العاصمة القديمة.", fr: "Les expositions retracent l'ingénierie hydraulique nabatéenne, le commerce caravanier et la vie quotidienne antique." },
  },
  "museum-sculptures": {
    title: { en: "Nabataean Stonework & Ceramics", ar: "المنحوتات والفخار النبطي", fr: "Sculptures et céramiques nabatéennes" },
    detail: { en: "Central vitrines preserve carved sandstone capitals, painted pottery, and delicate terracotta oil lamps.", ar: "تحتفظ الواجهات الزجاجية الوسطى بتيجان حجرية منحوتة وأوانٍ فخارية مطلية ومصابيح زيت دقيقة الصنع.", fr: "Les vitrines centrales abritent des chapiteaux sculptés, des poteries peintes et des lampes à huile en terre cuite." },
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

const DEST_NAME_KEYS: Record<string, UIStringKey> = {
  petra: "destPetra",
  jerash: "destJerash",
  "wadi-rum": "destWadiRum",
};

const DEST_SUMMARY_KEYS: Record<string, UIStringKey> = {
  petra: "destSummaryPetra",
  jerash: "destSummaryJerash",
  "wadi-rum": "destSummaryWadiRum",
};

export function getLocalizedDestinationName(locale: Locale, slug: string, fallback: string): string {
  const key = DEST_NAME_KEYS[slug];
  return key ? t(locale, key) : fallback;
}

export function getLocalizedDestinationSummary(locale: Locale, slug: string, fallback: string): string {
  const key = DEST_SUMMARY_KEYS[slug];
  return key ? t(locale, key) : fallback;
}

const INTEREST_KEYS: Record<string, UIStringKey> = {
  history: "interestHistory",
  architecture: "interestArchitecture",
  adventure: "interestAdventure",
  photography: "interestPhotography",
  culture: "interestCulture",
};

export function getLocalizedInterest(locale: Locale, value: string, fallback: string): string {
  const key = INTEREST_KEYS[value];
  return key ? t(locale, key) : fallback;
}

const VISITOR_KEYS: Record<string, UIStringKey> = {
  jordanian: "visitorJordanian",
  arab: "visitorArab",
  international: "visitorInternational",
};

export function getLocalizedVisitorCategory(locale: Locale, value: string, fallback: string): string {
  const key = VISITOR_KEYS[value];
  return key ? t(locale, key) : fallback;
}

export function formatLocalizedHours(locale: Locale, minutes: number): string {
  const hours = minutes / 60;
  const formatted = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  if (locale === "ar") {
    return `${formatted} ${t(locale, "hoursUnit")}`;
  }
  if (locale === "fr") {
    return `${formatted} ${Number(formatted) === 1 ? "heure" : "heures"}`;
  }
  return `${formatted} ${Number(formatted) === 1 ? "hour" : "hours"}`;
}

export function formatLocalizedMinutes(locale: Locale, minutes: number): string {
  if (locale === "ar") {
    if (minutes === 1) return "دقيقة واحدة";
    if (minutes === 2) return "دقيقتان";
    if (minutes >= 3 && minutes <= 10) return `${minutes} دقائق`;
    return `${minutes} دقيقة`;
  }
  if (locale === "fr") {
    return `${minutes} min`;
  }
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}

export function formatLocalizedVisitDate(locale: Locale, isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const intlLocale = locale === "ar" ? "ar-JO" : locale === "fr" ? "fr-FR" : "en-GB";
  try {
    return new Intl.DateTimeFormat(intlLocale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatLocalizedBudget(locale: Locale, amountJOD: number): string {
  const formatted = Number.isInteger(amountJOD) ? String(amountJOD) : amountJOD.toFixed(2);
  return `${formatted} ${t(locale, "currencyJod")}`;
}

export function localizeEntryLabel(locale: Locale, rawLabel: string | null | undefined): string {
  if (!rawLabel) return t(locale, "jrJourneyStart");
  if (rawLabel === "Petra Visitor Center / Main Trail") return t(locale, "jrPetraEntryLabel");
  return rawLabel;
}

export function formatLocalizedConfidence(locale: Locale, confidence: string): string {
  if (confidence === "verified") return t(locale, "confVerified");
  if (confidence === "estimated") return t(locale, "confEstimated");
  if (confidence === "demo") return t(locale, "confDemo");
  return t(locale, "confUnknown");
}

export function formatLocalizedVisitsCount(locale: Locale, count: number): string {
  if (locale === "ar") {
    if (count === 1) return "زيارة واحدة مختارة";
    if (count === 2) return "زيارتان مختارتان";
    if (count >= 3 && count <= 10) return `${count} زيارات مختارة`;
    return `${count} زيارة مختارة`;
  }
  if (locale === "fr") {
    return `${count} ${count === 1 ? "visite sélectionnée" : "visites sélectionnées"}`;
  }
  return `${count} ${count === 1 ? "selected visit" : "selected visits"}`;
}

export function formatLocalizedStopCountWord(locale: Locale, count: number): string {
  if (locale === "ar") {
    if (count >= 3 && count <= 10) return "محطات.";
    return "محطة.";
  }
  return t(locale, "jrScrollHintSuffix");
}

export function localizeSelectionReason(
  locale: Locale,
  matchedLabels: string[],
  fallback: string,
): string {
  if (fallback === "Selected manually by visitor") {
    return t(locale, "jrManualSelectionReason");
  }
  if (locale === "en") return fallback;
  const countMatch = /\((\d+) of (\d+) selected interests\)/.exec(fallback);
  if (matchedLabels.length > 0 && countMatch) {
    const matchedCount = countMatch[1];
    const totalCount = countMatch[2];
    if (locale === "ar") {
      return `يطابق ${matchedLabels.join(" و")} (${matchedCount} من أصل ${totalCount} اهتمامات مختارة) ويتناسب مع الوقت المتاح لك.`;
    }
    return `Correspond à ${matchedLabels.join(" et ")} (${matchedCount} sur ${totalCount} centres d'intérêt) et s'intègre dans votre temps disponible.`;
  }
  return fallback;
}

export function localizeOperatingAccess(
  locale: Locale,
  availability: { status: string; opens?: string; closes?: string; confidence?: string; basis?: string },
): string {
  if (availability.status !== "within-operating-window" || !availability.opens || !availability.closes) {
    if (locale === "ar") return "ساعات الفتح غير موثّقة لهذا التاريخ";
    if (locale === "fr") return "Horaires d'ouverture non vérifiés pour cette date";
    return "Opening hours not verified for this date";
  }
  const range = `${availability.opens}–${availability.closes}`;
  if (locale === "ar") {
    const conf = availability.confidence === "verified" ? "معلومات موثّقة" : "تقدير تخطيطي";
    if (availability.basis === "inherited-site") {
      return `دخول البترا العام ${range} (${conf}؛ دون جدول مستقل للمعلم)`;
    }
    if (availability.basis === "site-only") {
      return `نافذة الموقع ${range}؛ وصول المعلم المستقل يحتاج تأكيداً`;
    }
    return `ساعات الفتح المسجّلة ${range} (${conf})`;
  }
  if (locale === "fr") {
    const conf = availability.confidence === "verified" ? "information vérifiée" : "estimation de planification";
    if (availability.basis === "inherited-site") {
      return `Accès général de Pétra ${range} (${conf} ; sans horaire propre)`;
    }
    if (availability.basis === "site-only") {
      return `Plage du site ${range} ; accès indépendant à confirmer`;
    }
    return `Plage d'ouverture enregistrée ${range} (${conf})`;
  }
  const conf = availability.confidence === "verified" ? "verified information" : "planning estimate";
  if (availability.basis === "inherited-site") {
    return `Inherited Petra site access ${range} (${conf}; no independent stop schedule)`;
  }
  if (availability.basis === "site-only") {
    return `Site window ${range}; independent stop access still needs confirmation`;
  }
  return `Recorded opening window ${range} (${conf})`;
}
