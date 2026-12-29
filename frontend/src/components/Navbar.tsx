import { NavLink } from "react-router-dom";

const links = [
  { to: "/daily", label: "Daily" },
  { to: "/unlimited", label: "Unlimited" },
  { to: "/stats", label: "Stats" },
];

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <span className={`inline-flex items-center gap-2 font-display font-extrabold tracking-tight ${big ? "text-5xl sm:text-6xl" : "text-xl"}`}>
      <span
        aria-hidden
        className={`relative inline-grid place-items-center bg-tag text-cream rotate-[-8deg] tag-shadow-sm ${big ? "h-14 w-16 text-3xl" : "h-7 w-8 text-base"}`}
        style={{ clipPath: "polygon(0 0, 72% 0, 100% 50%, 72% 100%, 0 100%)", borderRadius: 6 }}
      >
        $
      </span>
      <span>
        Guess<span className="text-tag">Worth</span>
      </span>
    </span>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b-2 border-ink/90 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <NavLink to="/" aria-label="GuessWorth home">
          <Logo />
        </NavLink>
        <ul className="flex gap-1 text-sm font-semibold">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 transition ${isActive ? "bg-ink text-cream" : "hover:bg-ink/10"}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
