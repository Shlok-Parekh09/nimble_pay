import { PaymentHeader, PaymentPin, TopUpAction, paymentAction, paymentStep } from "@/components/PaymentFlow";
import PaymentReceipt from "@/components/PaymentReceipt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fastagPurchaseAmount, isPaymentService, normalizeFastagRegistration, paymentServices } from "@/constants/paymentServices";
import { usePayDemoBillMutation } from "@/redux/features/transaction/transactions.api";
import type { ITransaction } from "@/types";
import { ServiceIllustration, serviceDesigns, serviceIntros, serviceStyle, type IllustratedService } from "@/components/ServiceArtwork";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import { formatWalletAmount, walletCurrencySymbol } from "@/utils/walletCurrency";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Navigate, useLocation, useParams } from "react-router";
import PhoneTopUp from "./PhoneTopUp";

export default function PayService() {
  const { service = "" } = useParams();
  if (import.meta.env.VITE_BASE_API_URL || !isPaymentService(service)) return <Navigate to="/user/overview" replace />;
  if (service === "mobile") return <PhoneTopUp />;
  return <ServicePayment key={service} service={service} />;
}

type Step = "intro" | "recipient" | "amount" | "pin";

function ServicePayment({ service }: { service: IllustratedService }) {
  const details = paymentServices[service];
  const design = serviceDesigns[service];
  const intro = serviceIntros[service];
  const pending = useRef(false);
  const { state } = useLocation();
  const home = state?.from === "services" ? "/user/services" : "/user/overview";
  const { data: wallet } = useMyWalletQuery();
  const limit = wallet?.data?.dailyLimit ?? 25000;
  const [pay, { isLoading }] = usePayDemoBillMutation();
  const [buyingFastag, setBuyingFastag] = useState(false);
  const [reference, setReference] = useState("");
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<Step>("intro");
  const [receipt, setReceipt] = useState<ITransaction>();
  const [error, setError] = useState("");
  const selected = details.options.find(item => item.reference === reference.trim());
  const recipient = buyingFastag ? "New FASTag" : selected?.name ?? details.label;
  const RecipientIcon = design.main;

  function choose(nextReference: string, preset?: number) {
    setReference(nextReference);
    setAmount(preset !== undefined ? String(preset) : "");
    setError("");
    setStep("amount");
    window.scrollTo(0, 0);
  }

  function submitReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = reference.trim();
    if (buyingFastag) {
      const registration = normalizeFastagRegistration(value);
      if (!registration) { setError("Enter a valid vehicle registration."); return; }
      choose(registration, fastagPurchaseAmount);
      return;
    }
    if (value.length < 3) {
      setError("Enter at least three characters.");
      return;
    }
    choose(value, selected?.amount);
  }

  function goBack() {
    if (pending.current) return;
    setError("");
    setStep(step === "pin" ? "amount" : step === "amount" && service !== "events" ? "recipient" : "intro");
    window.scrollTo(0, 0);
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setError("");
    try {
      const pin = String(new FormData(event.currentTarget).get("pin") || "");
      const response = await pay({
        service, reference: reference.trim(), amount: Number(amount), pin,
        ...(buyingFastag ? { fastagAction: "purchase" } : {}),
      }).unwrap();
      setReceipt(response.data);
    } catch (failure) {
      const hint = failure as { data?: { message?: string } };
      setError(hint.data?.message || "Payment could not be completed. Try again.");
    } finally { pending.current = false; }
  }

  if (receipt) return <PaymentReceipt transaction={receipt} onAgain={() => {
    setReceipt(undefined);
    setBuyingFastag(false);
    setReference("");
    setAmount("");
    setStep("intro");
  }} />;

  function startFastag(purchase: boolean) {
    setBuyingFastag(purchase);
    setReference("");
    setAmount("");
    setError("");
    setStep("recipient");
    window.scrollTo(0, 0);
  }

  return <main className="wallet-payment-screen mx-auto flex w-full min-w-0 max-w-md flex-col" style={serviceStyle(design)}>
    <PaymentHeader title={step === "pin" ? "Confirm payment" : buyingFastag && step !== "intro" ? "Buy new FASTag" : details.label} back={step === "intro" ? home : goBack} />
    {step === "intro" && <div className={paymentStep + " items-center text-center"}>
      <div className="grid w-full flex-1 content-center justify-items-center gap-5">
        <ServiceIllustration service={service} />
        <h2 className="max-w-[19ch] text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
          {service === "events" ? "Pay for movies or events anytime" : design.headline}
        </h2>
        <p className="max-w-[24rem] text-sm leading-relaxed text-muted-foreground sm:text-base">{intro.description}</p>
      </div>
      <div className="grid w-full max-w-xs gap-3">
        {service === "events" ? <>
          <Button className="min-h-13 rounded-full" onClick={() => choose(paymentServices.events.options[0].reference, paymentServices.events.options[0].amount)}>Book movie tickets</Button>
          <Button variant="outline" className="min-h-13 rounded-full border-primary text-primary" onClick={() => choose(paymentServices.events.options[1].reference, paymentServices.events.options[1].amount)}>Book live events</Button>
        </> : service === "fastag" ? <>
          <Button className="min-h-13 rounded-full" onClick={() => startFastag(false)}>Recharge FASTag</Button>
          <Button variant="outline" className="min-h-13 rounded-full border-primary bg-transparent text-primary" onClick={() => startFastag(true)}>Buy new FASTag</Button>
        </> : <Button className="min-h-13 rounded-full" onClick={() => setStep("recipient")}>{"action" in intro ? intro.action : "Continue"}</Button>}
      </div>
    </div>}
    {step === "recipient" && <form key="recipient" onSubmit={submitReference} className={paymentStep}>
      <label className="grid gap-2 text-sm font-semibold">{details.reference}
        <Input name="reference" minLength={3} maxLength={buyingFastag ? 16 : 40} required value={reference} onChange={event => {
          setReference(event.target.value);
          setError("");
        }} placeholder={buyingFastag ? "MH01AB2047" : undefined} className="h-13 rounded-xl bg-card" />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!buyingFastag && <section aria-labelledby="sample-options" className="space-y-2.5">
        <h2 id="sample-options" className="text-base font-bold">{design.choices}</h2>
        {details.options.map((item, index) => {
          const Icon = index === 0 ? design.detail : design.main;
          return <button type="button" key={item.reference} onClick={() => choose(item.reference, item.amount)}
            className="service-option flex min-h-16 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring">
            <span className="service-tint grid size-10 shrink-0 place-items-center rounded-xl"><Icon aria-hidden="true" className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.name}</span><span className="block text-xs text-muted-foreground">{item.reference}</span></span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </button>;
        })}
      </section>}
      <Button className={paymentAction} type="submit">Continue <ArrowRight aria-hidden="true" /></Button>
    </form>}
    {step === "amount" && <form key="amount" onSubmit={event => { event.preventDefault(); setStep("pin"); }} className={paymentStep}>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <span className="service-tint grid size-12 shrink-0 place-items-center rounded-xl"><RecipientIcon aria-hidden="true" className="size-6" /></span>
        <div className="min-w-0"><p className="break-words font-bold">{recipient}</p><p className="break-all text-sm text-muted-foreground">{reference}</p></div>
      </div>
      <label className="grid gap-1 rounded-xl border border-border bg-card px-4 pt-3 pb-2 text-sm font-semibold focus-within:border-foreground/55">
        {buyingFastag ? "Tag price" : "Enter Amount"}
        <span className="flex items-center gap-1 text-2xl text-muted-foreground">
          <span aria-hidden="true">{walletCurrencySymbol}</span>
          <Input name="amount" type="number" inputMode="decimal" min=".01" max={limit} step=".01" value={amount}
            onChange={event => setAmount(event.target.value)} readOnly={buyingFastag} placeholder="0.00" required
            className="service-amount-input h-11 min-w-0 border-0 bg-transparent px-0 text-2xl font-bold shadow-none focus-visible:ring-0 md:text-2xl dark:bg-transparent" />
        </span>
      </label>
      {buyingFastag && <p className="text-sm text-muted-foreground">This is a sample purchase using your demo balance.</p>}
      <TopUpAction label={buyingFastag ? "Swipe to Buy" : "Swipe to Pay"} />
    </form>}
    {step === "pin" && <form key="pin" onSubmit={confirm} className={paymentStep}>
      <p className="rounded-xl border border-border bg-card p-3 text-center text-sm">
        {recipient} · <strong>{formatWalletAmount(Number(amount))}</strong>
      </p>
      <PaymentPin error={error} busy={isLoading} />
    </form>}
  </main>;
}
