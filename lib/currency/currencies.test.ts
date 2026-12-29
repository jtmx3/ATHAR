import assert from "node:assert/strict";
import { test } from "node:test";
import {
  convertFromJod,
  convertFromUsd,
  CURRENCIES,
  formatJodPriceInCurrency,
  formatUsdRangeInCurrency,
  isCurrencyCode,
} from "./currencies";

test("CURRENCIES includes JOD, USD, EUR, and all 6 GCC currencies individually", () => {
  const codes = CURRENCIES.map((c) => c.code);
  assert.deepEqual(codes, ["JOD", "USD", "EUR", "SAR", "AED", "KWD", "QAR", "BHD", "OMR"]);
  for (const c of CURRENCIES) {
    assert.ok(c.jodPerUnit > 0);
    assert.ok(isCurrencyCode(c.code));
    for (const loc of ["en", "ar", "fr"] as const) {
      assert.ok(c.name[loc].trim().length > 0);
      assert.ok(c.symbol[loc].trim().length > 0);
    }
  }
});

test("identity conversions preserve exact amounts", () => {
  assert.equal(convertFromJod(50, "JOD"), 50);
  assert.equal(convertFromUsd(150, "USD"), 150);
});

test("cross-currency conversions return realistic CBJ-anchored values", () => {
  const fiftyJodInUsd = convertFromJod(50, "USD");
  assert.ok(fiftyJodInUsd > 68 && fiftyJodInUsd < 73);
  const fiftyJodInSar = convertFromJod(50, "SAR");
  assert.ok(fiftyJodInSar > 255 && fiftyJodInSar < 275);
  const fiftyJodInKwd = convertFromJod(50, "KWD");
  assert.ok(fiftyJodInKwd > 20 && fiftyJodInKwd < 24);
  const hundredUsdInEur = convertFromUsd(100, "EUR");
  assert.ok(hundredUsdInEur > 85 && hundredUsdInEur < 105);
});

test("formatted outputs include expected symbols and official JOD reference when converted", () => {
  assert.equal(formatJodPriceInCurrency(50, "JOD", "ar"), "50 د.أ");
  const sarPrice = formatJodPriceInCurrency(50, "SAR", "ar");
  assert.ok(sarPrice.includes("ر.س") && sarPrice.includes("50 د.أ"));
  assert.equal(formatUsdRangeInCurrency(130, 230, "USD", "en"), "$130 – $230");
  assert.ok(formatUsdRangeInCurrency(130, 230, "EUR", "fr").includes("€"));
  assert.ok(formatUsdRangeInCurrency(130, 230, "OMR", "ar").includes("ر.ع"));
});
