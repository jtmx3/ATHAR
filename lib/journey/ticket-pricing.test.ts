import assert from "node:assert/strict";
import { test } from "node:test";
import {
  convertBudgetInputToJod,
  getLandmarkTicketInfo,
  resolveVisitorEntryTicketJod,
} from "./ticket-pricing";

test("resolveVisitorEntryTicketJod returns exact official nationality fees", () => {
  const jo = resolveVisitorEntryTicketJod({
    destination: "petra",
    visitorCategory: "jordanian",
    visitDate: "2026-12-30",
  });
  assert.equal(jo.status, "verified");
  assert.equal(jo.amountJOD, 1);

  const resident = resolveVisitorEntryTicketJod({
    destination: "petra",
    visitorCategory: "international",
    answers: { residentInJordan: "yes" },
  });
  assert.equal(resident.status, "verified");
  assert.equal(resident.amountJOD, 10);

  const arab = resolveVisitorEntryTicketJod({
    destination: "petra",
    visitorCategory: "international",
    answers: { residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "yes" },
  });
  assert.equal(arab.status, "verified");
  assert.equal(arab.amountJOD, 30);

  const overnight = resolveVisitorEntryTicketJod({
    destination: "petra",
    visitorCategory: "international",
    answers: {
      residentInJordan: "no",
      temporaryPassportHolder: "no",
      arabNationality: "no",
      staysOvernightInJordan: "yes",
    },
  });
  assert.equal(overnight.status, "verified");
  assert.equal(overnight.amountJOD, 50);

  const dayTrip = resolveVisitorEntryTicketJod({
    destination: "petra",
    visitorCategory: "international",
    answers: {
      residentInJordan: "no",
      temporaryPassportHolder: "no",
      arabNationality: "no",
      staysOvernightInJordan: "no",
    },
  });
  assert.equal(dayTrip.status, "verified");
  assert.equal(dayTrip.amountJOD, 90);
});

test("getLandmarkTicketInfo marks Petra Museum free and inner monuments with nationality price", () => {
  const museum = getLandmarkTicketInfo({
    poiId: "petra-museum",
    entryTicketJod: 50,
    locale: "ar",
    currency: "JOD",
  });
  assert.equal(museum.requiresTicket, false);
  assert.equal(museum.badge, "لا يتطلب تذكرة");

  const treasuryJo = getLandmarkTicketInfo({
    poiId: "petra-treasury",
    entryTicketJod: 1,
    locale: "ar",
    currency: "JOD",
  });
  assert.equal(treasuryJo.requiresTicket, true);
  assert.ok(treasuryJo.badge.includes("1 د.أ"));

  const treasuryIntl = getLandmarkTicketInfo({
    poiId: "petra-treasury",
    entryTicketJod: 50,
    locale: "ar",
    currency: "SAR",
  });
  assert.equal(treasuryIntl.requiresTicket, true);
  assert.ok(treasuryIntl.badge.includes("ر.س") && treasuryIntl.badge.includes("50 د.أ"));
});

test("convertBudgetInputToJod preserves JOD and converts foreign currencies accurately", () => {
  assert.equal(convertBudgetInputToJod("50", "JOD"), "50");
  assert.equal(convertBudgetInputToJod("100", "USD"), "70.90");
  assert.equal(convertBudgetInputToJod("", "SAR"), "");
});
