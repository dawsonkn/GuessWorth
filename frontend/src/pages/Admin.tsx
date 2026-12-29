import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../services/api";
import type { AdminItem } from "../types";
import { CATEGORY_META } from "../utils/categories";
import { formatCents, parseDollarsToCents } from "../utils/money";

const KEY = "gw_admin_key"; // sessionStorage only: cleared when the tab closes

function Row({ item, adminKey, onDone }: { item: AdminItem; adminKey: string; onDone: () => void }) {
  const [price, setPrice] = useState((item.price_cents / 100).toString());
  const [title, setTitle] = useState(item.title);
  const [err, setErr] = useState<string | null>(null);

  async function save(status?: AdminItem["status"]) {
    const cents = parseDollarsToCents(price);
    if (!cents) return setErr("Invalid price");
    try {
      await adminApi.update(adminKey, item.id, { title, price_cents: cents, ...(status ? { status } : {}) });
      onDone();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <li className="space-y-2 rounded-2xl border-2 border-ink bg-paper p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-soft">
        <span>{CATEGORY_META[item.category].emoji} {CATEGORY_META[item.category].label}</span>
        <span>· difficulty {item.difficulty}</span>
        <span>· current {formatCents(item.price_cents)}</span>
        {item.source_url ? (
          <a className="underline" href={item.source_url} target="_blank" rel="noopener noreferrer nofollow">source</a>
        ) : (
          <span className="text-tag">no source URL</span>
        )}
      </div>
      <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border px-2 py-1 font-bold" />
      <p className="text-sm text-ink-soft">{item.description}</p>
      <div className="flex flex-wrap gap-2">
        <input value={price} onChange={(e) => setPrice(e.target.value)} className="w-32 rounded-lg border px-2 py-1" aria-label="Price in dollars" />
        <button onClick={() => save("approved")} className="rounded-lg bg-mint px-3 py-1 font-bold">Approve</button>
        <button onClick={() => save("rejected")} className="rounded-lg bg-tag px-3 py-1 font-bold text-cream">Reject</button>
        <button onClick={() => save()} className="rounded-lg border px-3 py-1 font-bold">Save</button>
      </div>
      {err && <p className="text-sm text-tag">{err}</p>}
    </li>
  );
}

export default function Admin() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [draftKey, setDraftKey] = useState("");
  const [status, setStatus] = useState<AdminItem["status"]>("pending");
  const [items, setItems] = useState<AdminItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!adminKey) return;
    try {
      setItems(await adminApi.items(adminKey, status));
      setMsg(null);
    } catch (e) {
      setMsg((e as Error).message);
      if ((e as { status?: number }).status === 401) {
        sessionStorage.removeItem(KEY);
        setAdminKey("");
      }
    }
  }, [adminKey, status]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!adminKey)
    return (
      <form
        className="mx-auto max-w-sm space-y-3 py-10"
        onSubmit={(e) => {
          e.preventDefault();
          sessionStorage.setItem(KEY, draftKey);
          setAdminKey(draftKey);
        }}
      >
        <h1 className="font-display text-2xl font-extrabold">Admin</h1>
        <input type="password" autoComplete="off" value={draftKey} onChange={(e) => setDraftKey(e.target.value)} placeholder="Admin key" className="w-full rounded-lg border-2 border-ink px-3 py-2" />
        <button className="w-full rounded-lg bg-ink py-2 font-bold text-cream">Unlock</button>
        {msg && <p className="text-tag">{msg}</p>}
      </form>
    );

  return (
    <section className="space-y-4 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto font-display text-2xl font-extrabold">Content review</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value as AdminItem["status"])} className="rounded-lg border-2 border-ink px-2 py-1">
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <button
          onClick={async () => {
            try {
              const r = await adminApi.schedule(adminKey, 14);
              setMsg(`Scheduled ${r.scheduled.length} new day(s).`);
            } catch (e) {
              setMsg((e as Error).message);
            }
          }}
          className="rounded-lg bg-sun px-3 py-1 font-bold"
        >
          Schedule 14 days
        </button>
        <button onClick={() => { sessionStorage.removeItem(KEY); setAdminKey(""); }} className="rounded-lg border px-3 py-1">
          Lock
        </button>
      </div>
      {msg && <p className="font-semibold">{msg}</p>}
      {items.length === 0 ? <p className="text-ink-soft">Nothing here.</p> : (
        <ul className="space-y-3">{items.map((i) => <Row key={i.id} item={i} adminKey={adminKey} onDone={load} />)}</ul>
      )}
    </section>
  );
}
