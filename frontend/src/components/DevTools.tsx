/**
 * LOCAL TESTING PANEL — development builds only.
 * App.tsx loads this file only when import.meta.env.DEV is true, so production builds
 * don't contain it. The backend /api/dev routes also refuse anything that isn't
 * ENVIRONMENT=development on localhost.
 */
import { useEffect, useState } from "react";
import { ApiError, request, TOKEN_KEY } from "../services/api";

type Action = { label: string; hint: string; run: () => Promise<unknown> };

const post = (path: string, body?: unknown) =>
  request(`/dev${path}`, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

const actions: Action[] = [
  { label: "Replay today", hint: "Erase your guesses for today's game", run: () => post("/replay-today") },
  { label: "New items today", hint: "Swap today's game for 7 random items", run: () => post("/new-items-today") },
  { label: "Unlimited on", hint: "Unlock Unlimited without paying", run: () => post("/premium", { on: true }) },
  { label: "Unlimited off", hint: "Back to a free player", run: () => post("/premium", { on: false }) },
  {
    label: "New player",
    hint: "Forget this browser's player (fresh stats & streak)",
    run: async () => localStorage.removeItem(TOKEN_KEY),
  },
];

export default function DevTools() {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    request("/dev/status")
      .then(() => setAvailable(true))
      .catch(() => setAvailable(false));
  }, []);

  if (!available) return null;

  async function run(a: Action) {
    setBusy(a.label);
    setMsg(null);
    try {
      await a.run();
      window.location.reload(); // simplest way to reset every bit of game state
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "Failed");
      setBusy(null);
    }
  }

  return (
    <div className="fixed bottom-3 left-3 z-[60] flex flex-col items-start gap-2">
      {open && (
        <div className="w-72 border-4 border-dashed border-brick bg-cream p-3 shadow-[4px_4px_0_#1F2421]">
          <p className="mb-2 font-display text-[10px] text-brick">Testing tools · localhost only</p>
          <ul className="flex flex-col gap-1.5">
            {actions.map((a) => (
              <li key={a.label}>
                <button
                  onClick={() => run(a)}
                  disabled={!!busy}
                  className="w-full bg-ink px-3 py-2 text-left text-cream hover:bg-ink/85 disabled:opacity-50"
                >
                  <span className="block font-display text-[10px]">{busy === a.label ? "Working…" : a.label}</span>
                  <span className="block text-base leading-5 text-cream/70">{a.hint}</span>
                </button>
              </li>
            ))}
          </ul>
          {msg && <p className="mt-2 font-pixel text-sm text-brick">{msg}</p>}
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="border-2 border-ink bg-brick px-3 py-2 font-display text-[10px] text-white shadow-[3px_3px_0_#1F2421]"
      >
        {open ? "Close" : "Test"}
      </button>
    </div>
  );
}
