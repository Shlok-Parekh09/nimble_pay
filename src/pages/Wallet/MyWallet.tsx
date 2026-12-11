import Logo from "@/assets/icons/Logo";
import { ActivityArtwork } from "@/components/PaymentActivity";
import { ReferenceCardFace, cardDesigns, type CardDesign } from "@/components/ReferenceCardFace";
import { SettingsArtwork } from "@/components/WalletSettingsScreen";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import { formatWalletAmount } from "@/utils/walletCurrency";
import { Eye, EyeOff } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { ApplyForAgentModal } from "./ApplyForAgentModal";

type DemoCard = { name: string; target: number; design?: CardDesign };
const primaryButton = "min-h-12 w-full rounded-full bg-[#6952ef] font-bold text-white hover:bg-[#5e46df]";

function loadCard(key: string): DemoCard | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value && typeof value.name === "string" && Number.isFinite(value.target) ? value : null;
  } catch {
    return null;
  }
}

function XCardEditor({ card, balance, value, number, format, onBack, onSave }: {
  card: DemoCard | null; balance: number; value: string; number: string; format: (amount: number) => string;
  onBack: () => void; onSave: (card: DemoCard) => void;
}) {
  const [design, setDesign] = useState<CardDesign>(card?.design && cardDesigns.includes(card.design) ? card.design : "peach");
  const [target, setTarget] = useState(card ? String(card.target) : "");
  const [validation, setValidation] = useState("");
  const limit = Math.max(0, Math.floor(balance * 100) / 100);
  const progress = limit ? Math.min(100, Math.max(0, (Number(target) || 0) / limit * 100)) : 0;

  return <main className="mx-auto w-full max-w-[30rem] lg:max-w-5xl">
    <header className="relative flex min-h-11 items-center justify-center px-11">
      <Button type="button" size="icon" variant="ghost" className="absolute left-0 rounded-full" aria-label="Back to cards" onClick={onBack}><SettingsArtwork name="back" size={46} /></Button>
      <h1 className="text-center text-xl font-bold tracking-tight sm:text-2xl">{card ? "Edit X-Card" : "Create New X-Card"}</h1>
    </header>
    <div className="mt-3 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      <section aria-label="Card preview" className="space-y-3">
        <ReferenceCardFace design={design} label="Balance" value={value} number={number} compact />
        <div className="flex items-center justify-center gap-0.5" role="group" aria-label="Card designs">
          {cardDesigns.map(choice => <button key={choice} type="button" aria-label={choice[0].toUpperCase() + choice.slice(1) + " design"} aria-pressed={design === choice} onClick={() => setDesign(choice)}
            className="grid h-9 min-w-4 place-items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-ring">
            <span aria-hidden="true" className={"h-2 rounded-full transition-[width] " + (design === choice ? "w-8 bg-[#6952ef]" : "w-2 bg-[#bfb2ff]")} />
          </button>)}
        </div>
      </section>

      <form className="flex min-h-[max(24rem,calc(100svh-22rem))] flex-col gap-4 border-t border-border pt-3 lg:min-h-[27rem] lg:rounded-3xl lg:border lg:bg-card lg:p-6" onSubmit={event => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name") || "").trim();
        const deposit = Number(target);
        if (!name || !Number.isFinite(deposit) || deposit < 0 || deposit > limit || Math.abs(deposit * 100 - Math.round(deposit * 100)) > 0.00001) {
          setValidation("Enter a card name and a deposit target within your wallet balance.");
          return;
        }
        onSave({ name, target: deposit, design });
      }}>
        <label className="grid gap-3 font-bold">X-Card Name<Input name="name" required maxLength={35} defaultValue={card?.name} placeholder="Name your card" className="h-14 rounded-xl bg-card font-normal shadow-none" onChange={() => setValidation("")} /></label>
        <label className="grid gap-3 font-bold">Enter Card Deposit<Input type="number" inputMode="decimal" min={0} max={limit} step=".01" value={target} onChange={event => { setTarget(event.target.value); setValidation(""); }} placeholder="0.00" required className="h-14 rounded-xl bg-card font-normal shadow-none" /></label>
        <div className="space-y-1">
          <div className="flex justify-between text-sm font-bold text-muted-foreground" aria-hidden="true"><span>0</span><span>100</span></div>
          <input aria-label="Deposit percentage" aria-valuetext={Math.round(progress) + "%, " + format(Number(target) || 0)} type="range" className="reference-deposit-track h-10 w-full rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-ring"
            disabled={limit === 0} min={0} max={100} step={1} value={Math.round(progress)} style={{ "--deposit-progress": progress + "%" } as CSSProperties}
            onChange={event => { setTarget((limit * Number(event.target.value) / 100).toFixed(2)); setValidation(""); }} />
        </div>
        <p className="text-sm text-muted-foreground">Saves a demo deposit target on this device. Your wallet balance stays the same.</p>
        {validation && <p role="alert" className="text-sm text-destructive">{validation}</p>}
        <Button type="submit" className={"mt-auto " + primaryButton}>Confirm</Button>
      </form>
    </div>
  </main>;
}

export default function MyWallet() {
  const { data: user } = useUserInfoQuery();
  const { data: response, isLoading, isError, refetch } = useMyWalletQuery();
  const [params, setParams] = useSearchParams();
  const [visible, setVisible] = useState(true);
  const [details, setDetails] = useState(false);
  const [savedCard, setSavedCard] = useState<{ key: string; card: DemoCard } | null>(null);
  const wallet = response?.data;

  if (isLoading) return <Skeleton className="mx-auto h-64 w-full max-w-4xl rounded-2xl" />;
  if (isError || !wallet) return <main className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-5"><h1 className="text-xl font-semibold">Wallet unavailable</h1><Button variant="outline" className="mt-3" onClick={() => refetch()}>Retry</Button></main>;

  const format = (value: number) => formatWalletAmount(value, wallet.currency);
  const demo = !import.meta.env.VITE_BASE_API_URL && user?.data?.role === "USER";
  const cardKey = "nimble-x-card:" + wallet._id;
  const xCard = savedCard?.key === cardKey ? savedCard.card : loadCard(cardKey);
  const maskedNumber = "\u2022\u2022\u2022\u2022 " + wallet.walletNumber.slice(-4);
  const balanceText = visible ? format(wallet.balance) : "\u2022\u2022\u2022\u2022\u2022\u2022";
  const receivedText = visible ? format(wallet.totalReceived) : "\u2022\u2022\u2022\u2022\u2022\u2022";

  function showEditor(open: boolean) {
    setParams(open ? { card: "x" } : {}, { replace: !open });
    window.scrollTo(0, 0);
  }

  async function copyNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      toast.success("Wallet number copied");
    } catch {
      toast.error("Select the wallet number to copy it.");
    }
  }

  if (demo && params.get("card") === "x") return <XCardEditor
    card={xCard} balance={wallet.balance} value={balanceText} number={maskedNumber} format={format} onBack={() => showEditor(false)} onSave={card => {
      try { localStorage.setItem(cardKey, JSON.stringify(card)); }
      catch { toast.error("Could not save the card on this device."); return; }
      setSavedCard({ key: cardKey, card });
      showEditor(false);
    }} />;

  const status = <span className="rounded-md bg-[#6952ef] px-2 py-0.5 text-xs font-bold capitalize text-white">{wallet.status.toLowerCase()}</span>;
  const buttonClass = "grid size-8 shrink-0 place-items-center rounded-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <main className="mx-auto w-full max-w-[30rem] space-y-5 lg:max-w-5xl">
      <header className="flex min-h-11 items-center gap-3"><Logo /><h1 className="text-2xl font-bold tracking-tight">My Card</h1></header>
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-7">
        <section className="min-w-0 space-y-2.5 lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-5" aria-labelledby="main-card">
          <div className="flex min-h-8 items-center gap-2">
            <h2 id="main-card" className="shrink-0 font-bold">M-Card</h2>{status}
            <span className="ml-auto hidden truncate text-xs font-bold min-[355px]:block">Balance: {balanceText}</span>
            <button type="button" className={buttonClass + " min-[355px]:ml-0 ml-auto"} aria-label={visible ? "Hide balance" : "Show balance"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
            <button type="button" className={buttonClass} aria-label="Wallet details" onClick={() => setDetails(true)}><ActivityArtwork name="more" size={44} /></button>
          </div>
          <ReferenceCardFace design="peach" label="Balance" value={balanceText} number={maskedNumber} sample={demo} />
        </section>
        <section className="min-w-0 space-y-2.5 border-t border-border pt-2 lg:rounded-3xl lg:border lg:bg-card lg:p-5" aria-labelledby="activity-card">
          <div className="flex min-h-8 items-center gap-2">
            <h2 id="activity-card" className="shrink-0 font-bold">E-Card</h2>{status}
            <span className="ml-auto truncate text-xs font-bold">Received: {receivedText}</span>
            <Link className={buttonClass} to="../transaction-history" aria-label="Card activity"><ActivityArtwork name="more" size={44} /></Link>
          </div>
          <ReferenceCardFace design="violet" label="Total received" value={receivedText} number={maskedNumber} sample={demo} />
        </section>
      </div>
      {demo && <section className="space-y-3 border-t border-border pt-3 lg:rounded-3xl lg:border lg:bg-card lg:p-5" aria-labelledby="x-card-title">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 id="x-card-title" className="font-bold">{xCard ? xCard.name : "Add X-Card"}</h2>
          <Button type="button" className={primaryButton + " lg:w-55"} onClick={() => showEditor(true)}>{xCard ? "Edit X-Card" : "X-Card"}</Button>
        </div>
        {xCard && <div className="max-w-[27rem]"><ReferenceCardFace design={xCard.design || "violet"} label="Deposit target" value={format(xCard.target)} number="Demo X-Card" compact /></div>}
      </section>}

      <Dialog open={details} onOpenChange={setDetails}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-md">
          <DialogHeader><DialogTitle>Wallet details</DialogTitle><DialogDescription>Review your wallet number and limits.</DialogDescription></DialogHeader>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm [&_dd]:break-words [&_dd]:text-right [&_dt]:text-muted-foreground">
            <dt>Wallet number</dt><dd>{wallet.walletNumber}</dd>
            <dt>Account holder</dt><dd>{user?.data?.name || "-"}</dd>
            <dt>Currency</dt><dd>{wallet.currency}</dd>
            <dt>Daily limit</dt><dd>{format(wallet.dailyLimit)}</dd>
            <dt>Monthly limit</dt><dd>{format(wallet.monthlyLimit)}</dd>
            <dt>PIN status</dt><dd>{wallet.pinLockedUntil ? "Locked until " + new Date(wallet.pinLockedUntil).toLocaleString() : "Available"}</dd>
            <dt>PIN attempts</dt><dd>{wallet.pinAttempts}</dd>
            <dt>Deposited</dt><dd>{format(wallet.totalDeposited)}</dd>
            <dt>Withdrawn</dt><dd>{format(wallet.totalWithdrawn)}</dd>
            <dt>Sent</dt><dd>{format(wallet.totalSent)}</dd>
            <dt>Received</dt><dd>{format(wallet.totalReceived)}</dd>
          </dl>
          <Button type="button" className="rounded-full" onClick={() => copyNumber(wallet.walletNumber)}>Copy wallet number</Button>
          {import.meta.env.VITE_BASE_API_URL && user?.data?.role === "USER" && <ApplyForAgentModal />}
        </DialogContent>
      </Dialog>
    </main>
  );
}
