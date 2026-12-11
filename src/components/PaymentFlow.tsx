import { Input } from "@/components/ui/input";
import { walletCurrencySymbol } from "@/utils/walletCurrency";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { Link } from "react-router";

export const paymentScreen = "wallet-payment-screen mx-auto w-full max-w-md";
export const paymentForm = "flex min-h-[calc(100svh-8rem)] flex-col gap-4 sm:min-h-[min(36rem,calc(100svh-7rem))]";
export const paymentStep = "flex min-h-[calc(100svh-7rem)] flex-1 flex-col gap-5 pt-4 sm:min-h-[min(42rem,calc(100svh-8rem))]";
export const paymentAction = "mt-auto min-h-13 w-full rounded-full";

export function PaymentHeader({ title, back, action }: { title: string; back: string | (() => void); action?: ReactNode }) {
  const arrow = <ArrowLeft className="size-5" aria-hidden="true" />;
  const backClass = "absolute left-0 grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring";
  return <header className="relative flex min-h-11 items-center justify-center px-11">
    {typeof back === "string"
      ? <Link to={back} className={backClass} aria-label="Back">{arrow}</Link>
      : <button type="button" className={backClass} onClick={back} aria-label="Back">{arrow}</button>}
    <h1 className="text-center text-xl font-bold tracking-tight">{title}</h1>
    {action && <span className="absolute right-0">{action}</span>}
  </header>;
}

export function PaymentPortrait({ name, picture, large }: { name: string; picture?: string; large?: boolean }) {
  return <span aria-hidden="true" className={"grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-bold text-primary " + (large ? "size-20 text-2xl" : "size-13 text-sm")}>
    {picture ? <img src={picture} alt="" className="size-full object-cover" /> : name.trim().slice(0, 2).toUpperCase()}
  </span>;
}

export function PaymentAmount({ value, onChange, readOnly }: { value?: string; onChange?: (value: string) => void; readOnly?: boolean }) {
  return <label className="grid gap-1 rounded-xl border border-border bg-card px-4 pt-3 pb-2 text-sm font-semibold focus-within:border-foreground/55">
    <span>Amount</span>
    <span className="flex items-center gap-1 text-2xl text-muted-foreground">
      <span aria-hidden="true">{walletCurrencySymbol}</span>
      <Input name="amount" type="number" inputMode="decimal" min=".01" step=".01" value={value}
        onChange={onChange ? event => onChange(event.target.value) : undefined} readOnly={readOnly} placeholder="0.00" required
        className="h-11 min-w-0 appearance-textfield border-0 bg-transparent px-0 text-2xl font-bold shadow-none focus-visible:ring-0 md:text-2xl dark:bg-transparent [&::-webkit-inner-spin-button]:appearance-none" />
    </span>
  </label>;
}

export function PaymentPin({ error, busy, label = "Confirm payment" }: { error?: string; busy: boolean; label?: string }) {
  const [pin, setPin] = useState("");
  const hint = useId();
  const errorId = useId();
  return <>
    <div className="mt-8 grid justify-items-center gap-3 text-center">
      <h2 className="text-2xl font-bold tracking-tight">Enter your PIN</h2>
      <p id={hint} className="text-sm text-muted-foreground">Enter your wallet PIN to confirm payment.</p>
      <label className="group/pin relative mt-2 grid w-full max-w-sm grid-cols-4 justify-items-center gap-2">
        <span className="sr-only">Wallet PIN</span>
        <input type="text" name="pin" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={pin}
          onChange={event => setPin(event.target.value.replace(/\D/g, ""))}
          autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus required
          aria-invalid={!!error} aria-describedby={error ? hint + " " + errorId : hint}
          data-1p-ignore data-lpignore="true" data-bwignore
          className="absolute inset-0 z-10 h-full w-full opacity-0 [-webkit-text-security:disc]" />
        {Array.from({ length: 4 }, (_, index) => <span aria-hidden="true" key={index}
          className={"grid aspect-square w-full max-w-15 place-items-center rounded-xl border bg-card text-xl " +
            (index === Math.min(pin.length, 3) ? "border-foreground/15 group-focus-within/pin:border-foreground/55" : "border-foreground/15")}>
          {pin.length > index ? "\u2022" : ""}
        </span>)}
      </label>
    </div>
    {error && <p id={errorId} role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" className={paymentAction} disabled={busy}>{busy ? "Confirming..." : label}</Button>
  </>;
}

export function TopUpAction({ label = "Swipe for Top Up" }: { label?: string } = {}) {
  const start = useRef<number | null>(null);
  const consumed = useRef(false);
  const [offset, setOffset] = useState(0);

  return <Button type="button" className={paymentAction + " relative mx-auto min-h-14 max-w-65 touch-pan-y bg-[#6952ef] pl-13 text-base font-bold text-white shadow-[0_4px_8px_#34247040] hover:bg-[#5f48e0]"}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      start.current = event.clientX;
      consumed.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => { if (start.current !== null) setOffset(Math.max(0, Math.min(70, event.clientX - start.current))); }}
    onPointerCancel={() => { start.current = null; setOffset(0); }}
    onPointerUp={event => {
      if (start.current === null) return;
      const distance = event.clientX - start.current;
      start.current = null;
      setOffset(0);
      consumed.current = Math.abs(distance) >= 10;
      if (distance >= 55) event.currentTarget.form?.requestSubmit();
    }}
    onClick={event => {
      if (event.detail === 0 || !consumed.current) event.currentTarget.form?.requestSubmit();
      consumed.current = false;
    }}>
    <span className="pointer-events-none absolute left-1.5 grid size-10 place-items-center rounded-full bg-white text-primary" style={{ translate: `${offset}px` }}><img alt="" src="/wallet-topup-swipe.png" width={31} height={27} className="h-auto w-7" /></span>
    {label}
  </Button>;
}
