import { PaymentHeader, PaymentPin, TopUpAction, paymentForm, paymentScreen } from "@/components/PaymentFlow";
import PaymentReceipt from "@/components/PaymentReceipt";
import { TopUpCardPicker, topUpScreen } from "@/components/TopUpCardPicker";
import type { CardDesign } from "@/components/ReferenceCardFace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoTopUpBanks, type DemoTopUpBank } from "@/constants/demoTopUpBanks";
import { useTopUpDemoWalletMutation } from "@/redux/features/transaction/transactions.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import type { ITransaction } from "@/types";
import { formatWalletAmount, walletCurrencySymbol } from "@/utils/walletCurrency";
import { useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";

export default function CashIn() {
  if (import.meta.env.VITE_BASE_API_URL) return <main className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-5"><h1 className="text-2xl font-bold">Cash in</h1><p className="mt-2 text-muted-foreground">Give your wallet number to an agent to deposit money into your wallet.</p></main>;
  return <DemoTopUp />;
}

function DemoTopUp() {
  const { state } = useLocation();
  const [step, setStep] = useState<"start" | "amount" | "pin">("start");
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState<DemoTopUpBank>("citi");
  const [design, setDesign] = useState<CardDesign>("peach");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ITransaction>();
  const [topUp, { isLoading }] = useTopUpDemoWalletMutation();
  const { data: response } = useMyWalletQuery();
  const wallet = response?.data;
  const inFlight = useRef(false);
  const max = Math.min(wallet?.dailyLimit ?? 25000, 25000);
  const presets = [250, 500, 1000].filter(value => value <= max);

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const pin = String(new FormData(event.currentTarget).get("pin") || "");
    inFlight.current = true;
    setError("");
    try {
      const result = await topUp({ amount: Number(amount), pin, fundingBank: bank }).unwrap();
      setReceipt(result.data);
    } catch (failure) {
      setError((failure as { data?: { message?: string } }).data?.message || "Top-up could not be completed.");
    } finally { inFlight.current = false; }
  }

  if (receipt) return <PaymentReceipt transaction={receipt} />;
  const back = step === "start" ? (state?.from === "services" ? "/user/services" : "/user/overview") : () => {
    if (!isLoading) { setError(""); setStep(step === "pin" ? "amount" : "start"); }
  };

  return <main className={step === "amount" ? topUpScreen : paymentScreen}>
    <PaymentHeader title={step === "pin" ? "Confirm payment" : step === "amount" ? "Top Up to Card" : "Top up"} back={back} />
    {step === "start" ? <div className="mt-4 grid justify-items-center gap-5 pb-8 text-center">
      <img src="/wallet-reference-top-up.png" alt="" width={347} height={301} className="w-full max-w-78 rounded-2xl" />
      <h2 className="max-w-xs text-xl font-bold leading-snug sm:text-2xl">Top up your card or your phone anytime</h2>
      <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Add sample funds to your Nimble wallet card or try a mobile recharge.</p>
      <div className="grid w-full max-w-60 gap-3">
        <Button type="button" className="min-h-12 rounded-full" onClick={() => setStep("amount")}>Top up to card</Button>
        <Button asChild variant="outline" className="min-h-12 rounded-full border-primary text-primary"><Link to="/user/pay/mobile">Top up to phone</Link></Button>
      </div>
    </div> : step === "amount" ? <form className="mt-4 grid min-w-0 gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-start lg:gap-7" onSubmit={event => { event.preventDefault(); setError(""); setStep("pin"); }}>
      <div className="min-w-0 space-y-6 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-6">
        <fieldset className="min-w-0">
          <legend className="mb-4 text-lg font-bold">Select Bank</legend>
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {demoTopUpBanks.map(option => <label key={option.id} className={"relative flex min-h-[5.35rem] min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border bg-card px-1.5 py-2 text-center text-[.7rem] leading-tight font-bold focus-within:ring-2 focus-within:ring-ring sm:text-sm " + (option.id === bank ? "border-primary/30 shadow-[0_3px_12px_#5844d926]" : "border-border hover:border-primary/35")}>
              <input type="radio" name="bank" value={option.id} checked={option.id === bank} onChange={() => setBank(option.id)} className="sr-only" />
              <span aria-hidden="true" className="flex h-9 w-full max-w-20 items-center justify-center rounded-lg bg-white"><img alt="" src={"/wallet-topup-" + option.id + ".png"} width={option.imageWidth} height={option.imageHeight} className="max-h-8 max-w-full object-contain" />{option.id === "usbank" && <span className="text-base leading-none font-black tracking-tight text-[#0a4e8d]">bank</span>}</span>
              {option.name}
            </label>)}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Sample bank choices use demo funds.</p>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-3 text-lg font-bold">Choose Amount</legend>
          <label className="grid gap-1 rounded-xl border border-border bg-card px-4 pt-3 pb-2">
            <span className="text-sm font-semibold">Enter Amount</span>
            <span className="flex items-center gap-1 text-2xl font-bold text-muted-foreground"><span aria-hidden="true">{walletCurrencySymbol}</span><Input name="amount" aria-label="Enter Amount" type="number" min=".01" max={max} step=".01" inputMode="decimal" required value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00" className="h-12 min-w-0 border-0 bg-transparent px-0 text-2xl font-bold shadow-none focus-visible:ring-0 dark:bg-transparent" /></span>
          </label>
          <div className="mt-4 flex flex-wrap gap-2.5">{presets.map(value => <Button key={value} type="button" aria-pressed={Number(amount) === value} onClick={() => setAmount(String(value))}
            className={"min-h-10 rounded-xl px-3 font-bold " + (Number(amount) === value ? "bg-[#6952ef] text-white hover:bg-[#5942db]" : "bg-[#ddd3ff] text-[#4d36ba] hover:bg-[#cec0ff]")}>{formatWalletAmount(value, undefined, 0)}</Button>)}</div>
        </fieldset>
      </div>
      <section aria-label="Destination card" className="grid min-w-0 gap-3 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <h2 className="hidden text-lg font-bold lg:block">Destination card</h2>
        <TopUpCardPicker design={design} onChange={setDesign} balance={wallet?.balance} ending={wallet?.walletNumber.slice(-4)} />
        <TopUpAction />
      </section>
    </form> : <form className={paymentForm} onSubmit={confirm}><PaymentPin error={error} busy={isLoading} label="Confirm top-up" /></form>}
  </main>;
}
