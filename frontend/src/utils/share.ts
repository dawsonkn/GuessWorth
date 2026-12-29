import type { GameSummary } from "../types";

/** Emoji-only share text. Never includes prices or item names (no spoilers). */
export function buildShareText(summary: GameSummary): string {
  const label = summary.number ? `GuessWorth #${summary.number}` : "GuessWorth Unlimited";
  const squares = summary.results.map((r) => r.emoji).join("");
  return `${label} 🏷️ ${summary.total_points}/${summary.max_points}\n${squares}\n${summary.rank_title}\n${window.location.origin}`;
}

export async function shareResult(text: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
      await navigator.share({ text });
      return "shared";
    }
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
