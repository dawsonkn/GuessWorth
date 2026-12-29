import { NavLink } from "react-router-dom";
import PixelLogo from "./PixelLogo";

const links = [
  { to: "/", label: "Start", short: "Start", end: true },
  { to: "/daily", label: "Daily game", short: "Daily" },
  { to: "/unlimited", label: "Unlimited", short: "Unlimited" },
  { to: "/stats", label: "High scores", short: "Scores" },
];

/** Phones: fixed bottom tab bar, always fully visible and in thumb reach. */
function BottomBar() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t-4 border-frame bg-sand pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-4">
        {links.map((l) => (
          <li key={l.to}>
            <NavLink
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-2 font-display text-[9px] ${isActive ? "bg-brick text-white" : "text-ink"}`
              }
            >
              {({ isActive }) => (
                <>
                  <span aria-hidden className={`size-3 ${isActive ? "bg-cream" : "bg-muted"}`} />
                  {l.short}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Menu({ variant }: { variant: "vertical" | "tabs" }) {
  const vertical = variant === "vertical";
  return (
    <nav aria-label="Main">
      <ul className={vertical ? "flex flex-col gap-1" : "-mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6"}>
        {links.map((l) => (
          <li key={l.to} className="shrink-0">
            <NavLink
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                [
                  "group flex items-center font-display transition-colors",
                  vertical ? "h-14 gap-4 pl-4 text-base xl:text-lg" : "h-11 gap-2.5 px-3 text-[11px] sm:text-xs",
                  isActive ? "bg-brick text-white" : "text-ink hover:bg-ink/5",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden
                    className={`shrink-0 ${vertical ? "size-4" : "size-2.5"} ${isActive ? "bg-cream" : "bg-muted group-hover:bg-ink-soft"}`}
                  />
                  {l.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Desktop: tall left column (logo top, menu bottom). Mobile/tablet: compact header with tab menu. */
export default function Navbar() {
  return (
    <>
      <header className="flex flex-col gap-4 lg:hidden">
        <NavLink to="/" aria-label="GuessWorth home" className="flex items-end justify-between gap-4">
          <PixelLogo layout="inline" className="h-7 w-auto sm:h-9" />
          <span className="hidden font-pixel text-base sm:block">How out of touch are you?</span>
        </NavLink>
        <div className="hidden md:block">
          <Menu variant="tabs" />
        </div>
      </header>
      <BottomBar />

      <aside className="hidden w-[300px] shrink-0 flex-col justify-between lg:flex lg:min-h-[820px] xl:w-[400px]">
        <NavLink to="/" aria-label="GuessWorth home" className="flex flex-col gap-[18px]">
          <PixelLogo className="w-[260px] xl:w-[378px]" />
          <span className="font-pixel text-lg leading-7 xl:text-xl">How out of touch are you?</span>
        </NavLink>
        <div className="w-full xl:w-[360px]">
          <Menu variant="vertical" />
        </div>
      </aside>
    </>
  );
}
