/* Runnable check for template token substitution: `npm run check`. */
import assert from "node:assert/strict";
import { HIDE_WHEN_ZERO, fillTokens, hasToken, singleToken, tokenizeCompanyNames } from "./templateTokens.ts";

// hasToken must give the same answer on repeat calls against the same string —
// a /g regex's .test() alternates true/false across calls if reused carelessly.
const s = "Tax ({{taxRate}}%)";
assert.equal(hasToken(s), true);
assert.equal(hasToken(s), true);
assert.equal(hasToken(s), true);
assert.equal(hasToken("Sub Total"), false);
assert.equal(hasToken("Sub Total"), false);

// substitution: known tokens replaced, unknown ones left visible (not blanked)
assert.equal(fillTokens("{{total}} due by {{due}}", { total: "E£ 100.00" }), "E£ 100.00 due by {{due}}");
assert.equal(fillTokens("Sub Total", {}), "Sub Total");

// single-token detection tolerates a prefix/suffix, rejects multi-token strings
assert.equal(singleToken("{{paid}}"), "paid");
assert.equal(singleToken("-{{paid}}"), "paid");
assert.equal(singleToken("{{taxRate}}%"), "taxRate");
assert.equal(singleToken("{{a}} of {{b}}"), null);
assert.equal(singleToken("no tokens here"), null);

assert.deepEqual([...HIDE_WHEN_ZERO], ["tax", "paid"]);

// literal company names in a footer become {{company}} (longest first, whole word, any case)
const names = ["Acme", "Acme Trading", "Zylker Dezigns"];
assert.equal(tokenizeCompanyNames("Thank you for shopping with Acme Trading!", names), "Thank you for shopping with {{company}}!");
assert.equal(tokenizeCompanyNames("Thanks — zylker dezigns team", names), "Thanks — {{company}} team");
assert.equal(tokenizeCompanyNames("Acmeville stays", names), "Acmeville stays");
assert.equal(tokenizeCompanyNames("شكرا لتعاملكم مع Acme", names), "شكرا لتعاملكم مع {{company}}");
assert.equal(tokenizeCompanyNames("no names", []), "no names");
assert.equal(fillTokens(tokenizeCompanyNames("Thanks, Acme", names), { company: "ZapBuy" }), "Thanks, ZapBuy");

console.log("templateTokens: all checks passed");
