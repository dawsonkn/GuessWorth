import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import GameBoard from "../components/GameBoard";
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

  if (premium === null) return <p className="py-20 text-center font-semibold">Loading…</p>;

  if (!premium)
    return (
      <section className="mx-auto max-w-md space-y-5 py-8 text-center">
        <h1 className="font-display text-4xl font-extrabold">GuessWorth Unlimited</h1>
        <p className="text-lg text-ink-soft">Can't wait until tomorrow? Play as many rounds as you like.</p>
        <ul className="space-y-2 rounded-3xl border-2 border-ink bg-paper p-5 text-left font-semibold tag-shadow">
          <li>♾️ Unlimited random rounds</li>
          <li>🚫 No ads, ever</li>
          <li>💳 One-time payment, yours for life</li>
        </ul>
        <motion.button
          whileTap={{ y: 3 }}
          onClick={buy}
          disabled={!paymentsOn || buying}
          className="w-full rounded-2xl border-2 border-ink bg-tag py-4 font-display text-xl font-extrabold text-cream tag-shadow-sm disabled:opacity-50"
        >
          {paymentsOn ? "Unlock for $4.99" : "Coming soon"}
        </motion.button>
        {message && <p className="font-semibold">{message}</p>}
      </section>
    );

  if (state.loading && !state.game) return <p className="py-20 text-center font-semibold">Shuffling items…</p>;
  if (!state.game) return <p className="py-20 text-center">{state.error}</p>;
  return <GameBoard state={state} onPlayAgain={() => void state.reload()} />;
}
