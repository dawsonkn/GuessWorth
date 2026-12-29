/** Score colour from the Den Console palette: teal (close) to brick (way off). */
export function colorForPoints(points: number) {
  if (points >= 90) return "#3F7F7A";
  if (points >= 70) return "#77803A";
  if (points >= 40) return "#D9A32E";
  return "#B4472F";
}

/** How many coins fly into the pig for a guess: 0 for a miss, up to 7 for a bullseye. */
export function coinsForPoints(points: number) {
  return points <= 0 ? 0 : Math.min(7, Math.ceil(points / 15));
}
