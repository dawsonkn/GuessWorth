import { useEffect, useRef, useState } from "react";
import { formatTyping, parseDollarsToCents } from "../utils/money";

export default function PriceInput({ onSubmit, disabled }: { onSubmit: (cents: number) => void; disabled?: boolean }) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const cents = parseDollarsToCents(value);

  useEffect(() => {
    // Don't pop the keyboard on phones; focus only where there's a real keyboard.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      className="flex w-full max-w-[320px] flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (cents && !disabled) onSubmit(cents);
      }}
    >
      <label className="flex h-16 items-center justify-center gap-1 bg-cream px-3 focus-within:outline-4 focus-within:outline-sun sm:h-[72px]">
        <span className="font-display text-xl text-ink/50 sm:text-2xl">$</span>
        <input
          ref={inputRef}
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="go"
          aria-label="Your price guess in dollars"
          placeholder="0.00"
          maxLength={16}
          value={value}
          onChange={(e) => setValue(formatTyping(e.target.value))}
          className="w-full min-w-0 bg-transparent text-center font-display text-xl tabular-nums text-ink outline-none focus-visible:outline-none placeholder:text-ink/25 sm:text-[26px]"
        />
      </label>
      <button type="submit" disabled={!cents || disabled} className="btn-sun h-14 font-display text-sm sm:h-16 sm:text-base">
        {disabled ? "Dropping…" : "Drop guess"}
      </button>
    </form>
  );
}
