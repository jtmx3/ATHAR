export type JourneyExtras = {
  hotelId: string | null;
  restaurantId: string | null;
  eventIds: string[];
};

const EXTRAS_KEY = "athar:journey-extras:v1";
const CUSTOM_STOPS_PREFIX = "athar:custom-stops:";
const JOURNEY_EVENTS_PREFIX = "athar:journey-events:";
const SAVED_JOURNEYS_KEY = "athar:saved-journeys:v1";
const LAST_JOURNEY_KEY = "athar:last-journey-href:v1";
export const JOURNEY_EXTRAS_EVENT = "athar:journey-extras-changed";

export type SavedJourneyRecord = {
  id: string;
  savedAt: string;
  href: string;
  visitDate: string;
  stopCount: number;
  plannedMinutes: number;
  hotelId: string | null;
  restaurantId: string | null;
  eventCount: number;
  isCustomized: boolean;
};

export const EMPTY_JOURNEY_EXTRAS: JourneyExtras = {
  hotelId: null,
  restaurantId: null,
  eventIds: [],
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadJourneyExtras(): JourneyExtras {
  if (!canUseStorage()) return { ...EMPTY_JOURNEY_EXTRAS, eventIds: [] };
  try {
    const raw = window.localStorage.getItem(EXTRAS_KEY);
    if (!raw) return { ...EMPTY_JOURNEY_EXTRAS, eventIds: [] };
    const parsed = JSON.parse(raw) as Partial<JourneyExtras>;
    return {
      hotelId: typeof parsed.hotelId === "string" ? parsed.hotelId : null,
      restaurantId: typeof parsed.restaurantId === "string" ? parsed.restaurantId : null,
      eventIds: Array.isArray(parsed.eventIds)
        ? parsed.eventIds.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return { ...EMPTY_JOURNEY_EXTRAS, eventIds: [] };
  }
}

export function saveJourneyExtras(extras: JourneyExtras): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras));
    window.dispatchEvent(new CustomEvent(JOURNEY_EXTRAS_EVENT, { detail: extras }));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}

export function loadCustomStopOrder(signature: string): string[] | null {
  if (!canUseStorage() || !signature) return null;
  try {
    const raw = window.localStorage.getItem(CUSTOM_STOPS_PREFIX + signature);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const ids = parsed.filter((id): id is string => typeof id === "string");
    return ids.length > 0 ? ids : null;
  } catch {
    return null;
  }
}

export function saveCustomStopOrder(signature: string, poiIds: string[] | null): void {
  if (!canUseStorage() || !signature) return;
  try {
    if (!poiIds || poiIds.length === 0) {
      window.localStorage.removeItem(CUSTOM_STOPS_PREFIX + signature);
    } else {
      window.localStorage.setItem(CUSTOM_STOPS_PREFIX + signature, JSON.stringify(poiIds));
    }
  } catch {
    // Ignore storage errors safely.
  }
}

export function loadLastJourneyHref(): string | null {
  if (!canUseStorage()) return null;
  try {
    const value = window.localStorage.getItem(LAST_JOURNEY_KEY);
    return value && value.startsWith("/journey") ? value : null;
  } catch {
    return null;
  }
}

export function saveLastJourneyHref(href: string): void {
  if (!canUseStorage() || !href.startsWith("/journey")) return;
  try {
    window.localStorage.setItem(LAST_JOURNEY_KEY, href);
  } catch {
    // Ignore storage errors safely.
  }
}

export function loadJourneyEvents(signature: string): string[] {
  if (!canUseStorage() || !signature) return [];
  try {
    const raw = window.localStorage.getItem(JOURNEY_EVENTS_PREFIX + signature);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveJourneyEvents(signature: string, eventIds: string[]): void {
  if (!canUseStorage() || !signature) return;
  try {
    window.localStorage.setItem(JOURNEY_EVENTS_PREFIX + signature, JSON.stringify(eventIds));
  } catch {
    // Ignore storage errors safely.
  }
}

export function loadSavedJourneys(): SavedJourneyRecord[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(SAVED_JOURNEYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed.filter((item) => item && typeof item.id === "string" && typeof item.href === "string") as SavedJourneyRecord[])
      : [];
  } catch {
    return [];
  }
}

export function saveJourneySnapshot(record: SavedJourneyRecord): SavedJourneyRecord[] {
  const existing = loadSavedJourneys().filter((item) => item.id !== record.id);
  const next = [record, ...existing].slice(0, 6);
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(SAVED_JOURNEYS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors safely.
    }
  }
  return next;
}

export function deleteSavedJourney(id: string): SavedJourneyRecord[] {
  const next = loadSavedJourneys().filter((item) => item.id !== id);
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(SAVED_JOURNEYS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors safely.
    }
  }
  return next;
}
