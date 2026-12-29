/** Block-letter wordmark from the Den Console design. Pure SVG, scales to any size. */
const GLYPHS: Record<string, string[]> = {
  G: ["###", "#..", "#.#", "#.#", "###"],
  U: ["#.#", "#.#", "#.#", "#.#", "###"],
  E: ["###", "#..", "##.", "#..", "###"],
  S: ["###", "#..", "###", "..#", "###"],
  W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  R: ["###", "#.#", "##.", "#.#", "#.#"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
};
const COLORS = ["#B4472F", "#D9A32E", "#3F7F7A", "#77803A", "#B4472F"];
const CELL = 18;

function layoutWord(word: string, x0: number, y0: number) {
  const blocks: { x: number; y: number; color: string }[] = [];
  let x = x0;
  [...word].forEach((ch, i) => {
    const g = GLYPHS[ch];
    g.forEach((row, ry) =>
      [...row].forEach((c, rx) => {
        if (c === "#") blocks.push({ x: x + rx, y: y0 + ry, color: COLORS[i % COLORS.length] });
      }),
    );
    x += g[0].length + 1;
  });
  return { blocks, width: x - x0 - 1 };
}

export default function PixelLogo({ layout = "stacked", className = "" }: { layout?: "stacked" | "inline"; className?: string }) {
  const guess = layoutWord("GUESS", 0, 0);
  const worth = layout === "stacked" ? layoutWord("WORTH", 0, 6) : layoutWord("WORTH", guess.width + 2, 0);
  const blocks = [...guess.blocks, ...worth.blocks];
  const cols = layout === "stacked" ? Math.max(guess.width, worth.width) : guess.width + 2 + worth.width;
  const rows = layout === "stacked" ? 11 : 5;

  return (
    <svg
      viewBox={`0 0 ${cols * CELL - 1} ${rows * CELL - 1}`}
      className={className}
      role="img"
      aria-label="GuessWorth"
      shapeRendering="crispEdges"
    >
      {blocks.map(({ x, y, color }) => {
        const px = x * CELL;
        const py = y * CELL;
        return (
          <g key={`${x}-${y}`}>
            <rect x={px} y={py} width={17} height={17} fill={color} />
            <path d={`M${px} ${py}h17v3h-14v14h-3z`} fill="#FFFFFF59" />
            <path d={`M${px + 17} ${py + 17}h-17v-3h14v-14h3z`} fill="#0000004D" />
          </g>
        );
      })}
    </svg>
  );
}
