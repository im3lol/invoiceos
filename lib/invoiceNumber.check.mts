/* Runnable check for invoice numbers + seeded randomness: `npm run check`. */
import assert from "node:assert/strict";
import { randomInvoiceNumber, seededUnit } from "./invoiceNumber.ts";

const d = new Date(2026, 11, 6); // Dec 2026
const n = randomInvoiceNumber(d);
assert.match(n, /^INV-2612-[2-9A-HJKMNP-Z]{5}$/);

// no ambiguous characters across many draws, and duplicates are avoided
const seen = new Set<string>();
for (let i = 0; i < 2000; i++) {
  const x = randomInvoiceNumber(d, seen);
  assert.doesNotMatch(x.slice(-5), /[01OIL]/);
  assert.ok(!seen.has(x));
  seen.add(x);
}

// seededUnit: deterministic, in range, varies by seed
assert.equal(seededUnit("INV-2612-ABCDE"), seededUnit("INV-2612-ABCDE"));
assert.notEqual(seededUnit("INV-2612-ABCDE"), seededUnit("INV-2612-ABCDF"));
for (const s of ["", "a", "INV-1", "x".repeat(100)]) {
  const u = seededUnit(s);
  assert.ok(u >= 0 && u < 1);
}

console.log("invoiceNumber: all checks passed");
