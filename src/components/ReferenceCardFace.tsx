export const cardDesigns = ["peach", "violet", "blue", "mint", "midnight"] as const;
export type CardDesign = (typeof cardDesigns)[number];

export function ReferenceCardFace({ design, label, value, number, sample = true, compact = false }: {
  design: CardDesign; label: string; value: string; number: string; sample?: boolean; compact?: boolean;
}) {
  return <div data-design={design} className={"reference-card-face flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] text-white " + (compact ? "aspect-[2.06] px-5 py-5" : "aspect-[1.72] px-5 py-6 sm:px-6")}>
    <div className="flex items-start justify-between gap-3">
      <p className="font-medium text-white/90">{label}</p>
      {sample ? <img src="/wallet-reference-card-mark.png" alt="" width={70} height={29} className="h-auto w-13 shrink-0 sm:w-15" /> :
        <span className="shrink-0 text-sm font-bold italic">NIMBLE</span>}
    </div>
    <p className="mt-2 break-words text-[clamp(1.4rem,5.6vw,2.1rem)] leading-tight font-semibold tracking-tight tabular-nums">{value}</p>
    <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm font-medium tracking-wide">
      <span className="min-w-0 break-words">{number}</span>
      {sample && <span className="shrink-0 text-xs tracking-[.13em] text-white/85">DEMO</span>}
    </div>
  </div>;
}
