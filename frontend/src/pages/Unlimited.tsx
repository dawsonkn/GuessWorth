import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ConsoleLayout from "../components/ConsoleLayout";
import GameBoard from "../components/GameBoard";
import PiggyBank from "../components/PiggyBank";
import { FallingPiece } from "../components/Playfield";
import ScreenMessage from "../components/ScreenMessage";
import { useGame } from "../hooks/useGame";
import { ApiError, api } from "../services/api";

const STRIPE_CHECKOUT_ORIGIN = "https://checkout.stripe.com";

export default function Unlimited() {
  const [params] = useSearchParams();
  const [premium, setPremium] = useState<boolean | null>(null);
  const [paymentsOn, setPaymentsOn] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [buying, setBuying] = useState(false);
  const state = useGame("unlimited", premium === true);

  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    async function check() {
      const me = await api.me().catch(() => null);
      if (cancelled) return;
      setPremium(!!me?.is_premium);
      // After Stripe redirects back, the webhook may take a moment. Poll briefly.
      if (!me?.is_premium && params.get("checkout") === "success" && tries++ < 10) {
        setMessage("Confirming your purchase…");
        window.setTimeout(check, 2000);
      } else if (params.get("checkout") === "success" && !me?.is_premium) {
        setMessage("Payment received but not confirmed yet. Refresh in a minute.");
      } else {
        setMessage(null);
      }
    }
    void check();
    api.paymentsStatus().then((s) => setPaymentsOn(s.enabled)).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [params]);

  async function buy() {
    setBuying(true);
    try {
      const res = await api.checkout();
      if (res.already_premium) return setPremium(true);
      // Only ever redirect to Stripe's own checkout domain.
      if (res.url && res.url.startsWith(STRIPE_CHECKOUT_ORIGIN)) window.location.assign(res.url);
      else setMessage("Checkout is unavailable right now.");
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : "Checkout is unavailable right now.");
    } finally {
      setBuying(false);
    }
  }

  if (premium === null) return <ScreenMessage title="Loading…" />;

  if (!premium)
    return (
      <ConsoleLayout
        hud={{ total: "$4.99", caption: "One-time unlock" }}
        playfield={
          <>
            <FallingPiece dropKey="unlimited" color={2} />
            <div className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-8 text-center text-cream">
              <h1 className="font-display text-base leading-8 sm:text-lg">
                Can't wait
                <br />
                <span className="text-sun">for tomorrow?</span>
              </h1>
              <ul className="flex flex-col gap-2 text-left font-pixel text-base">
                {["Unlimited random rounds", "No ads, ever", "Pay once, keep it forever"].map((s) => (
                  <li key={s} className="flex items-center gap-3">
                    <span aria-hidden className="size-2.5 bg-sun" />
                    {s}
                  </li>
                ))}
              </ul>
              <button onClick={buy} disabled={!paymentsOn || buying} className="btn-sun h-16 w-full max-w-[320px] font-display text-sm sm:text-base">
                {paymentsOn ? "Unlock $4.99" : "Coming soon"}
              </button>
              {message && <p className="font-pixel text-base">{message}</p>}
            </div>
          </>
        }
        aside={<PiggyBank label="Unlimited" total={4.99} />}
        stats={[
          { label: "Rounds", value: "∞" },
          { label: "Ads", value: "0" },
          { label: "Price", value: "$4.99" },
        ]}
      />
    );

  if (state.loading && !state.game) return <ScreenMessage title="Shuffling…" />;
  if (!state.game) return <ScreenMessage title="Out of items">{state.error}</ScreenMessage>;
  return <GameBoard state={state} onPlayAgain={() => void state.reload()} />;
}
