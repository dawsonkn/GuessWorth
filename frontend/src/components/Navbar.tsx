import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import PixelLogo from "./PixelLogo";

const links = [
  { to: "/", label: "Start", end: true },
  { to: "/daily", label: "Daily game" },
  { to: "/unlimited", label: "Unlimited" },
  { to: "/stats", label: "High scores" },
];

/** Pixel hamburger that turns into a pixel X. */
function MenuIcon({ open }: { open: boolean }) {
  const cells = open
    ? [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [0, 4], [4, 4]]
    : [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4]];
  return (
    <svg viewBox="0 0 25 25" className="size-6" aria-hidden shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`${x}${y}`} x={x * 5} y={y * 5} width={5} height={5} fill="currentColor" />
      ))}
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const firstLink = useRef<HTMLAnchorElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="relative z-30 flex h-12 shrink-0 items-center justify-between">
      <Link to="/" aria-label="GuessWorth home">
        <PixelLogo layout="inline" className="h-6 w-auto sm:h-7" />
      </Link>

      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="main-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className={`grid size-12 place-items-center transition-colors ${open ? "bg-ink text-cream" : "hover:bg-ink/10"}`}
      >
        <MenuIcon open={open} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 bg-ink/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              key="menu"
              id="main-menu"
              aria-label="Main"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-[min(calc(100vw-2rem),340px)] border-[6px] border-frame bg-sand p-2"
            >
              <ul className="flex flex-col gap-1">
                {links.map((l, i) => (
                  <li key={l.to}>
                    <NavLink
                      ref={i === 0 ? firstLink : undefined}
                      to={l.to}
                      end={l.end}
                      className={({ isActive }) =>
                        `group flex h-14 items-center gap-4 pl-4 font-display text-sm transition-colors ${isActive ? "bg-brick text-white" : "text-ink hover:bg-ink/5"}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span aria-hidden className={`size-3.5 shrink-0 ${isActive ? "bg-cream" : "bg-muted group-hover:bg-ink-soft"}`} />
                          {l.label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <p className="mt-2 border-t-4 border-frame px-4 pb-2 pt-3 font-pixel text-base text-ink-soft">How out of touch are you?</p>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
