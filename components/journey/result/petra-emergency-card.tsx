"use client";

import { AmbulanceIcon, Building2Icon, InfoIcon, PhoneCallIcon, ShieldAlertIcon, ShieldCheckIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

type EmergencyContact = {
  id: string;
  labelKey:
    | "emergencyUnified"
    | "emergencyClinic"
    | "emergencyTouristPetra"
    | "emergencyTouristJordan"
    | "emergencyVisitorCenter"
    | "emergencyInfoCenter";
  number: string;
  href: string;
  icon: "unified" | "clinic" | "police" | "visitor" | "info";
  highlight?: boolean;
};

const CONTACTS: readonly EmergencyContact[] = [
  { id: "911", labelKey: "emergencyUnified", number: "911", href: "tel:911", icon: "unified", highlight: true },
  { id: "clinic", labelKey: "emergencyClinic", number: "+962 77 223 3366", href: "tel:+962772233366", icon: "clinic" },
  { id: "petra-police", labelKey: "emergencyTouristPetra", number: "+962 3 2156487", href: "tel:+96232156487", icon: "police" },
  { id: "jordan-police", labelKey: "emergencyTouristJordan", number: "+962 79 550 5755", href: "tel:+962795505755", icon: "police" },
  { id: "visitor-center", labelKey: "emergencyVisitorCenter", number: "+962 3 2156044", href: "tel:+96232156044", icon: "visitor" },
  { id: "info-center", labelKey: "emergencyInfoCenter", number: "+962 79 929 1991", href: "tel:+962799291991", icon: "info" },
];

function ContactIcon({ kind }: { kind: EmergencyContact["icon"] }) {
  if (kind === "unified") return <ShieldAlertIcon aria-hidden="true" />;
  if (kind === "clinic") return <AmbulanceIcon aria-hidden="true" />;
  if (kind === "police") return <ShieldCheckIcon aria-hidden="true" />;
  if (kind === "visitor") return <Building2Icon aria-hidden="true" />;
  return <InfoIcon aria-hidden="true" />;
}

export function PetraEmergencyCard() {
  const { locale } = useLocale();
  return (
    <section className="jr-emergency" id="jr-emergency" aria-labelledby="jr-emergency-heading">
      <div className="jr-emergency-head">
        <div>
          <p className="jr-eyebrow">03 <i aria-hidden="true" /> {t(locale, "navEmergency")}</p>
          <h2 id="jr-emergency-heading">{t(locale, "emergencyHeading")}</h2>
          <p className="jr-emergency-sub">{t(locale, "emergencySubtitle")}</p>
        </div>
        <p className="jr-emergency-source">{t(locale, "emergencySource")}</p>
      </div>
      <ul className="jr-emergency-grid">
        {CONTACTS.map((c) => (
          <li key={c.id} className={c.highlight ? "is-primary" : undefined}>
            <a href={c.href} className="jr-emergency-item">
              <span className="jr-emergency-icon"><ContactIcon kind={c.icon} /></span>
              <span className="jr-emergency-copy">
                <small>{t(locale, c.labelKey)}</small>
                <b dir="ltr">{c.number}</b>
              </span>
              <PhoneCallIcon className="jr-emergency-call" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
