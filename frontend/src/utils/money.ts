const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatCents(cents: number): string {
  const dollars = cents / 100;
  return Math.abs(dollars) >= 100 ? usdWhole.format(dollars) : usd.format(dollars);
}

/** "1,250.5" -> 125050. Returns null for anything that isn't a positive amount. */
export function parseDollarsToCents(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

/** Adds thousands separators as the user types, keeping up to 2 decimals. */
export function formatTyping(input: string): string {
  const cleaned = input.replace(/[^\d.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  const withCommas = (whole.replace(/^0+(?=\d)/, "") || (rest.length ? "0" : "")).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rest.length ? `${withCommas}.${rest.join("").slice(0, 2)}` : withCommas;
}
