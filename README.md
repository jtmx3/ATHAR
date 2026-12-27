# ATHAR · أثر

**Personalized Heritage Journeys — Petra Pilot (Jordan)**  
*منصة أثر لتخطيط الرحلات التراثية المخصّصة وتجربة الواقع الافتراضي 360° في البتراء*

ATHAR turns a visitor's **date, start time, available hours, visitor category, interests, and budget** into a constraint-aware, ordered Petra itinerary — paired with a complete **14/14 interactive 360° VR walkthrough**, **42 narrated audio guides (AR / EN / FR)**, **full site-wide trilingual UI (`EN | عربي RTL | FR`)**, exact **Google Maps** place links, and official **Jordan & Petra emergency contacts**.

> **نظرة سريعة بالعربية:** تحوّل منصة **أثر** مدخلات الزائر (التاريخ، وقت البداية، الساعات المتاحة، فئة الزائر، الاهتمامات، والميزانية) إلى مسار زمني مرتّب لمعالم البتراء، مع جولة واقع افتراضي تفاعلية **360° لجميع المعالم الـ 14**، ودليل صوتي بـ **3 لغات** (منها العربية الفصحى المشكّلة)، وواجهة مترجمة بالكامل **إنجليزي / عربي RTL / فرنسي**، وروابط مباشرة لخرائط Google، وأرقام الطوارئ الرسمية في الأردن والبتراء.

---

## Key Features

### 1. Constraint-Aware Petra Journey Engine
- Builds ordered itineraries across all **14 canonical Petra landmarks** based on visitor category, entry eligibility pricing rules, visit date/start time, available duration, interests (`History`, `Architecture`, `Adventure`, `Photography`, `Culture`), and budget (`JOD`).
- Displays **source confidence labels** on every journey detail: **Verified**, **Estimated**, **Demo**, or **Unknown** — never fabricating missing data or treating unknown costs as zero.
- Generates a structured **Journey Report** documenting sources, limitations, and scheduling decisions.

### 2. Complete 14/14 Interactive 360° VR Walkthrough
- **14 seamless 2K (`2048×1024`) WebP panoramas** (`3.38 MiB` total) in `public/panoramas/petra/` covering every canonical stop:
  - Siq · Treasury (`Al-Khazneh`) · Monastery (`Ad Deir`) · Qasr al-Bint · Royal Tombs · Theatre · Great Temple · High Place of Sacrifice · Colonnaded Street · Street of Facades · Obelisk Tomb · Djinn Blocks · Temple of the Winged Lions · Petra Museum
- **Dual-sphere optical morph transitions** between landmarks (zero black flashes, sunlit bloom, FOV surge/settle).
- **First-person movement inside each stop:** drag 360°, `WASD` / Arrow keys, on-screen directional pad, and double-click ground gliding with depth parallax.
- **Custom GLSL atmospheric lighting shader:** switch live between **Day**, **Sunset**, and **Petra by Night** (twilight sky, stars, flickering candlelight, floating embers) plus volumetric sun god-rays.
- **Live SVG radar mini-map** synced to camera heading with click-to-jump navigation.
- **Guided Cinematic Auto-Tour** that narrates each stop and automatically morphs to the next stop along your itinerary.
- **Interactive architectural hotspots** (`en` / `ar` / `fr`) and survey-verified fact badges per landmark.

### 3. 42 Studio-Mastered Audio Guides (`AR / EN / FR`) + Ambient Sound
- **Arabic (`public/audio/petra/ar/`):** 14 fully diacritized Classical Arabic (`الفصحى`) narrations generated via `edge-tts` (`ar-SA-HamedNeural`) and loudness-mastered with `ffmpeg` (`scripts/audio/generate-fusha-arabic.py`).
- **English (`public/audio/petra/en/`) & French (`public/audio/petra/fr/`):** 28 narrations generated via ElevenLabs (`Eleven Multilingual v2`) and normalized to `-16 LUFS`.
- **Procedural Web Audio desert breeze engine** (`lib/journey/three/vr-audio-engine.ts`) with ambient canyon wind and subtle footsteps.

### 4. Full Site-Wide Trilingual Localization (`EN | عربي RTL | FR`)
- Instant language switcher across **Home, Footer, Destinations, Destination Detail, Journey Planner, Journey Result, Route Map, Emergency Card, and 360° VR HUD**.
- Synchronized `<html dir="rtl" lang="ar">`, **`Cairo` Arabic typography**, CSS logical properties, mirrored directional icons, localized dates/currency (`د.أ` / `JOD`), and LTR-locked clock ranges (`08:06–08:16`).

### 5. Route Overview Info Box, Google Maps & Visitor Safety
- **Route Overview inspector** displays an inline landmark info box with verified architectural fact chips, historical summary, and one-click audio narration.
- **Exact 1-to-1 Google Maps links** (`getGoogleMapsPlaceUrl`) mapped to every Petra landmark's official monument name (available in Route Overview, Leaflet Map popups, and the VR 360° HUD).
- **Official Emergency & Visitor Safety card** (`components/journey/result/petra-emergency-card.tsx`) with one-tap `tel:` links verified against `jordan.gov.jo` and `pdtra.gov.jo`:
  - Unified Emergency (Police · Ambulance · Civil Defense): **`911`**
  - Petra Onsite Aid Clinic (PDTRA): **`+962 77 223 3366`**
  - Tourist Police — Petra Visitor Center: **`+962 3 2156487`**
  - Jordan Tourist Police Hotline: **`+962 79 550 5755`**
  - Petra Visitor Center (PDTRA): **`+962 3 2156044`**
  - Petra Information Call Center: **`+962 79 929 1991`**

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Framework | **Next.js 16.3.7** (App Router, Turbopack), **React 19.2.8**, **TypeScript 5** |
| Styling & UI | **Tailwind CSS v4**, `shadcn`, `@base-ui/react`, `lucide-react`, `Cairo` + `Cormorant Garamond` + `Inter` |
| 360° VR & Audio | **Three.js 0.180**, **React Three Fiber 9**, custom GLSL shader, **Web Audio API** |
| Maps | **Leaflet 1.9** & **React Leaflet 5** |
| Media & Tooling | `sharp` (2K WebP processing), `ffmpeg` (audio mastering), `edge-tts` (Arabic Fusha TTS), Node test runner (`tsx --test`) |

---

## Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Run in development mode
pnpm dev

# 3. Build and start production server
pnpm build
pnpm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts

```bash
# Type-checking and linting
pnpm typecheck
pnpm lint

# Run unit tests (VR panoramas, i18n, engine, spatial, asset pipeline)
npx tsx --test lib/journey/three/petra-vr-panoramas.test.ts lib/i18n/translations.test.ts lib/journey/three/cinematic-playback.test.ts
pnpm test:asset3d
```

For the local 3D asset optimization pipeline documentation, see [docs/3d-asset-pipeline.md](docs/3d-asset-pipeline.md).

---

## Data Honesty & Attribution

- **Official references:** Site operating hours, official entry ticket categories/fees, landmark listings, and emergency numbers are grounded in **Visit Petra** (`visitpetra.jo`), **PDTRA** (`pdtra.gov.jo`), and the **Jordanian e-Government Portal** (`jordan.gov.jo`).
- **Prototype placeholders:** Visit durations and walking times currently marked **Demo** are prototype planning placeholders, not measured visitor averages.
- **360° VR panoramas:** Clearly disclosed inside the viewer as **illustrative 360° VR panoramas** for immersive exploration rather than live site photography.
- **Privacy & safety:** No user accounts, secrets, or personal identification documents are required.

---

## Project Structure

```text
app/                          # Next.js App Router pages (/, /plan, /journey, /destinations)
components/
  home/                       # Localized landing page (EN / AR RTL / FR)
  journey/
    result/                   # Route explorer, timeline, report, emergency card
    map/                      # Leaflet map panel & popups
    three/vr/                 # PetraVRViewer (360° WebGL sphere, shader, radar mini-map)
  layout/                     # Header, nav, mobile drawer, footer
lib/
  i18n/                       # Locale context & trilingual translations (EN / AR / FR)
  journey/                    # Petra dataset, planning engine, spatial models, VR registry
public/
  panoramas/petra/            # 14 seamless 2K WebP 360° VR panoramas (3.38 MiB total)
  audio/petra/{ar,en,fr}/     # 42 mastered MP3 landmark narrations
scripts/
  audio/                      # Classical Arabic Fusha TTS generation & mastering script
  asset3d/                    # Panorama & GLB inspection/optimization tooling
docs/
  3d-asset-pipeline.md        # Local 3D asset pipeline guide
```
