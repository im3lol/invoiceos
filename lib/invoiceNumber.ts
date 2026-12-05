/* Random, readable invoice numbers: INV-YYMM-XXXXX, e.g. "INV-2612-K7QM4".
 * The year+month prefix keeps them roughly sortable and easy to talk about;
 * the 5-char tail draws from 31 characters that can't be misread (no 0/O,
 * 1/I/L), giving ~28.6M combinations per month. */

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function randomInts(n: number): number[] {
  const out = new Uint32Array(n);
  if (typeof globalThis.crypto?.getRandomValues === "function") globalThis.crypto.getRandomValues(out);
  else for (let i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 2 ** 32);
  return [...out];
}

export function randomInvoiceNumber(now: Date = new Date(), taken: Iterable<string> = []): string {
  const used = new Set(taken);
  const prefix = "INV-" + String(now.getFullYear() % 100).padStart(2, "0") + String(now.getMonth() + 1).padStart(2, "0") + "-";
  for (;;) {
    const tail = randomInts(5).map((r) => ALPHABET[r % ALPHABET.length]).join("");
    const n = prefix + tail;
    if (!used.has(n)) return n;
  }
}

/** Stable pseudo-random number in [0, 1) derived from a string, so the stamp's
 * tilt and position differ per invoice yet never jump between re-renders,
 * previews and the printed copy. (FNV-1a hash.) */
export function seededUnit(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 2 ** 32;
}
