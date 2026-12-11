import { ReferenceCardFace, type CardDesign } from "@/components/ReferenceCardFace";
import { formatWalletAmount } from "@/utils/walletCurrency";

export const topUpCardDesigns = ["peach", "violet", "blue", "midnight"] as const;
export const topUpScreen = "wallet-payment-screen mx-auto w-full min-w-0 max-w-md lg:max-w-5xl";

export function TopUpCardPicker({ design, onChange, balance, ending }: {
  design: CardDesign; onChange: (design: CardDesign) => void; balance?: number; ending?: string;
}) {
  return <div className="min-w-0 space-y-2.5">
    <ReferenceCardFace design={design} label="Balance" value={balance === undefined ? "Loading..." : formatWalletAmount(balance)}
      number={ending ? "\u2022\u2022\u2022\u2022 " + ending : "Nimble wallet card"} compact />
    <div className="flex items-center justify-center gap-0.5" role="group" aria-label="Demo card designs">
      {topUpCardDesigns.map(option => <button key={option} type="button" aria-label={option[0].toUpperCase() + option.slice(1) + " card"} aria-pressed={design === option}
        className="grid h-8 min-w-4 place-items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-ring" onClick={() => onChange(option)}>
        <span aria-hidden="true" className={"h-2 rounded-full transition-[width] " + (design === option ? "w-8 bg-[#6952ef]" : "w-2 bg-[#bfb2ff]")} />
      </button>)}
    </div>
  </div>;
}
