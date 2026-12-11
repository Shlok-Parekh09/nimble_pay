import { formatWalletAmount } from "@/utils/walletCurrency";
import { useState } from "react";
import { Link } from "react-router";
import { ArrowDownLeft, ArrowUpRight, Check, ListFilter, ReceiptText, Smartphone, Wallet } from "lucide-react";

const samples = [
  { label: "Mobile recharge", amount: "−" + formatWalletAmount(250), icon: Smartphone },
  { label: "Wallet transfer", amount: "−" + formatWalletAmount(500), icon: ArrowUpRight },
  { label: "Cash in", amount: "+" + formatWalletAmount(1000), icon: ArrowDownLeft },
];

export default function ActivitySpotlight() {
  const [selected, setSelected] = useState(0);
  const entry = samples[selected];
  return (
    <section aria-labelledby="activity-spotlight" className="mx-auto max-w-7xl px-4 pb-7 sm:px-9 lg:px-12">
      <div className="grid items-center overflow-hidden rounded-3xl border border-[#dce9f2] bg-white lg:grid-cols-[1fr_1.05fr]">
        <div className="px-5 py-7 sm:p-9 lg:p-12">
          <span className="flex items-center gap-2 text-sm font-semibold text-[#175a9e]"><ReceiptText className="size-4" aria-hidden="true" /> Nimble Activity</span>
          <h2 id="activity-spotlight" className="mt-4 max-w-lg text-[clamp(1.9rem,4vw,3.8rem)] font-bold leading-[1.07] tracking-[-.045em] text-[#142946]">
            See where your <span className="text-[#096ea8]">money went.</span>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-[#384e67]">
            Search by name or reference, or filter by date and payment type. Open any transaction to check its amount, status, and reference.
          </p>
          <Link to="/demo?next=%2Fuser%2Ftransaction-history" className="mt-5 inline-block rounded-sm text-sm font-semibold text-[#154d82] underline underline-offset-4 hover:text-[#096ea8] focus-visible:outline-2 focus-visible:outline-ring">Open demo Activity</Link>
        </div>

        <div aria-label="Interactive activity preview" className="relative isolate flex min-h-79 items-center justify-center overflow-hidden bg-linear-to-br from-[#eaf5ff] via-[#f2faff] to-[#dff6f5] px-4 py-7 sm:min-h-96">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#98c3dc24_1px,transparent_1px),linear-gradient(90deg,#98c3dc24_1px,transparent_1px)] bg-size-[24px_24px]" />
          <div className="relative w-52 rounded-[1.7rem] border-[5px] border-[#183454] bg-[#f6faff] px-3 pt-3 pb-5 text-[#172e4a] shadow-[0_20px_50px_#184c6c26] sm:w-57">
            <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-[#bfd3e7]" />
            <div className="flex items-center justify-between"><span className="text-sm font-bold">Activity</span><ListFilter className="size-4 text-[#21598b]" /></div>
            <p className="mt-1 text-[.65rem] text-[#516980]">Sample wallet activity</p>
            <div className="mt-3 grid gap-2">
              {samples.map(({ label, amount, icon: Icon }, index) => <button type="button" key={label} aria-pressed={selected === index} onClick={() => setSelected(index)} className="rounded-lg border border-transparent bg-white px-2.5 py-2 text-left text-xs hover:border-[#83b8e0] aria-pressed:border-[#83b8e0]">
                <span className="flex items-center gap-1.5 font-medium"><Icon className="size-4 text-[#1769aa]" aria-hidden="true" />{label}</span>
                <span className="mt-1 flex items-center justify-between gap-1 text-[#516980]"><span>Completed</span><span className="font-semibold text-[#142946]">{amount}</span></span>
              </button>)}
            </div>
            <div className="mt-3 flex justify-center"><Wallet className="size-4 text-[#21598b]" /></div>
          </div>
          <div role="status" className="pointer-events-none absolute bottom-5 right-3 flex items-center gap-2 rounded-xl border border-[#cfe3ef] bg-white px-2.5 py-2 text-[#183454] shadow-[0_12px_25px_#184c6c24] sm:right-[12%] sm:px-3">
            <span className="grid size-8 place-items-center rounded-full bg-[#def5ec] text-[#16684f]"><Check className="size-4" /></span>
            <div><p className="text-xs font-semibold">Payment complete</p><p className="text-xs text-[#516980]">{entry.label} · {entry.amount}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
