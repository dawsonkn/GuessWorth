export default function StatRows({ rows, className = "" }: { rows: { label: string; value: string | number }[]; className?: string }) {
  return (
    <dl className={`flex flex-col ${className}`}>
      {rows.map((r) => (
        <div key={r.label} className="flex h-12 items-center justify-between border-t-4 border-frame">
          <dt className="font-pixel text-lg">{r.label}</dt>
          <dd className="font-display text-sm tabular-nums">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
