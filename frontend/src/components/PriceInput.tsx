import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { formatTyping, parseDollarsToCents } from "../utils/money";

export default function PriceInput({ onSubmit, disabled }: { onSubmit: (cents: number) => void; disabled?: boolean }) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const cents = parseDollarsToCents(value);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (cents && !disabled) onSubmit(cents);
      }}
    >
      <label className="flex flex-1 items-center gap-1 rounded-2xl border-2 border-ink bg-paper px-4 tag-shadow-sm focus-within:ring-4 focus-within:ring-tag/30">
        <span className="font-display text-2xl font-bold text-ink-soft">$</span>
        <input
          ref={inputRef}
          inputMode="decimal"
          autoComplete="off"
          aria-label="Your price guess in dollars"
          placeholder="0"
          maxLength={18}
          value={value}
          onChange={(e) => setValue(formatTyping(e.target.value))}
          className="w-full bg-transparent py-3 font-display text-2xl font-bold tabular-nums outline-none placeholder:text-ink/25"
        />
      </label>
      <motion.button
        whileTap={{ y: 3, boxShadow: "0 0 0 0 #1d1b2f" }}
        type="submit"
        disabled={!cents || disabled}
        className="rounded-2xl border-2 border-ink bg-tag px-6 font-display text-lg font-extrabold text-cream tag-shadow-sm transition enabled:hover:bg-tag-dark disabled:opacity-40"
      >
        Guess
      </motion.button>
    </form>
  );
}
