import heroImage from "@/assets/images/heroImage.png";
import { ArrowDownToLine, ReceiptText, Send, Smartphone, Wifi, Zap } from "lucide-react";

const services = [
  { label: "Mobile recharge", icon: Smartphone, color: "bg-[#def3ff] text-[#075283]" },
  { label: "Electricity bills", icon: Zap, color: "bg-[#fff4db] text-[#764c08]" },
  { label: "Internet bills", icon: Wifi, color: "bg-[#e4ebff] text-[#274e9a]" },
  { label: "Send money", icon: Send, color: "bg-[#e2f1ff] text-[#115595]" },
  { label: "Cash in", icon: ArrowDownToLine, color: "bg-[#e0f4ef] text-[#14644e]" },
  { label: "Payment history", icon: ReceiptText, color: "bg-[#ecedfd] text-[#3d498e]" },
];

export default function HeroSection() {
  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:gap-6 sm:px-9 sm:py-9 lg:px-12">
      <section aria-labelledby="wallet-headline" className="grid min-w-0 items-center gap-3 overflow-hidden rounded-3xl border border-[#d9e9f8] bg-linear-to-br from-white from-10% via-[#eaf7ff] to-[#c6eaff] px-5 py-7 sm:px-9 sm:py-8 lg:grid-cols-[1.12fr_.88fr] lg:gap-5 lg:px-12 lg:py-10">
        <div className="max-w-xl">
          <h1 id="wallet-headline" className="text-[clamp(2.35rem,5vw,4.5rem)] font-bold leading-[1.06] tracking-[-.05em] text-[#142946]">
            One wallet for <span className="text-[#0755a6]">everyday payments.</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#384e67] sm:text-lg">
            Send money, recharge a mobile number, and pay bills from one wallet. Check your balance before you pay and find the receipt in Activity.
          </p>
        </div>
        <div className="relative isolate mx-auto grid w-full max-w-61 place-items-center sm:max-w-79 lg:max-w-94">
          <div aria-hidden="true" className="absolute inset-[13%] -z-10 rounded-full bg-[#aeddf9] opacity-75" />
          <img src={heroImage} width={600} height={600} fetchPriority="high" alt="" className="block h-auto w-full object-contain" />
        </div>
      </section>

      <section aria-labelledby="payment-services" className="rounded-2xl border border-[#dce9f2] bg-white px-4 py-4 sm:px-6 sm:py-5">
        <h2 id="payment-services" className="text-lg font-semibold tracking-tight sm:text-xl">Recharges and bill payments</h2>
        <ul className="mt-4 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">
          {services.map(({ label, icon: Icon, color }) => (
            <li key={label} className="flex min-w-0 flex-col items-center gap-2 px-1 text-center text-xs font-medium text-[#203650] sm:text-sm">
              <span className={"grid size-11 place-items-center rounded-full sm:size-12 " + color}>
                <Icon aria-hidden="true" className="size-5 sm:size-6" strokeWidth={1.8} />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
