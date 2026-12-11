import { PaymentAmount, PaymentHeader, PaymentPin, PaymentPortrait, paymentAction, paymentScreen, paymentStep } from "@/components/PaymentFlow";
import PaymentReceipt from "@/components/PaymentReceipt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useCreatePaymentPlanMutation, useSaveTransferNoteMutation, useSentMoneyMutation } from "@/redux/features/transaction/transactions.api";
import { useAllUserQuery } from "@/redux/features/user/user.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import { formatWalletAmount } from "@/utils/walletCurrency";
import type { ITransaction } from "@/types";
import { Plus, Search, Star } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";

const walletNumber = /^(?:\+?\d{10,24}|[a-f0-9]{24})$/i;
type Recipient = { wallet: string; name?: string; picture?: string };
type Step = "recipient" | "amount" | "pin" | "schedule";

export default function SendMoneyPage() {
  const [params] = useSearchParams();
  const preset = (params.get("wallet") || "").trim();
  const planId = import.meta.env.VITE_BASE_API_URL ? "" : (params.get("plan") || "").slice(0, 40);
  const scheduleMode = !import.meta.env.VITE_BASE_API_URL && !planId && params.get("schedule") === "1";
  return <SendPayment scheduleMode={scheduleMode} key={params.toString()} preset={walletNumber.test(preset) ? preset : ""} query={(params.get("q") || "").slice(0, 80)} planId={planId} initialAmount={planId ? (params.get("amount") || "").slice(0, 12) : ""} scanned={Boolean(!planId && params.get("source") === "scan" && walletNumber.test(preset))} />;
}

function SendPayment({ preset, query, planId, initialAmount, scanned, scheduleMode }: { preset: string; query: string; planId: string; initialAmount: string; scanned: boolean; scheduleMode: boolean }) {
  const [recipient, setRecipient] = useState<Recipient | null>(preset ? { wallet: preset } : null);
  const [step, setStep] = useState<Step>(preset ? "amount" : "recipient");
  const [search, setSearch] = useState(query);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteState, setFavoriteState] = useState<{ key: string; wallets: string[] } | null>(null);
  const [amount, setAmount] = useState(initialAmount);
  const [scheduledAt, setScheduledAt] = useState("");
  const [showManual, setShowManual] = useState(false);
  const navigate = useNavigate();
  const demo = !import.meta.env.VITE_BASE_API_URL;
  const [schedule, { isLoading: scheduling }] = useCreatePaymentPlanMutation();
  const [saveNote] = useSaveTransferNoteMutation();
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ITransaction | null>(null);
  const inFlight = useRef(false);
  const { data: current } = useUserInfoQuery();
  const { data: wallet, isLoading: loadingWallet } = useMyWalletQuery();
  const favoriteKey = current?.data?._id ? "nimble-favorites:" + current.data._id : "";
  let favorites: string[] = [];
  if (favoriteState?.key === favoriteKey) favorites = favoriteState.wallets;
  else if (favoriteKey) {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      if (Array.isArray(saved)) favorites = saved.filter((value): value is string => typeof value === "string");
    } catch { /* Browser storage can be unavailable. */ }
  }
  function toggleFavorite(walletId: string) {
    if (!favoriteKey) return;
    const wallets = favorites.includes(walletId) ? favorites.filter(id => id !== walletId) : [...favorites, walletId];
    try { localStorage.setItem(favoriteKey, JSON.stringify(wallets)); } catch { /* Keep the preference in this session. */ }
    setFavoriteState({ key: favoriteKey, wallets });
  }
  const term = (step === "recipient" ? search : recipient?.name ? "" : recipient?.wallet || "").trim();
  const { currentData: directory, isFetching } = useAllUserQuery({ role: "USER", searchTerm: term, limit: 50 }, { skip: step !== "recipient" && !term });
  const [send, { isLoading: sending }] = useSentMoneyMutation();
  const contacts = (directory?.data ?? []).filter(person => person.wallet && person._id !== current?.data?._id && person.isActive !== "BLOCKED" && person.isActive !== "INACTIVE");
  const visibleContacts = onlyFavorites ? contacts.filter(person => favorites.includes(person.wallet)) : contacts;
  const match = contacts.find(person => person.wallet === recipient?.wallet || person.phone === recipient?.wallet);
  const recipientPicture = recipient?.picture || match?.picture;
  const recipientName = recipient?.name || match?.name || (recipient ? "Wallet ending " + recipient.wallet.slice(-4) : "");
  const numericAmount = Number(amount);
  const amountIsValid = /^\d+(?:\.\d{1,2})?$/.test(amount) && Number.isFinite(numericAmount) && numericAmount > 0;

  const manualWallet = !onlyFavorites && walletNumber.test(term) && term !== wallet?.data?.walletNumber && term !== wallet?.data?._id ? term : "";
  const nextRecipient = recipient ?? (manualWallet ? { wallet: manualWallet } : null);

  function move(next: Step) {
    setError("");
    setStep(next);
    window.scrollTo(0, 0);
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!amountIsValid) {
      setError("Enter an amount greater than zero with up to two decimal places.");
      return;
    }
    if (!wallet?.data) {
      setError("Your balance is unavailable. Try again.");
      return;
    }
    if (numericAmount > wallet.data.balance) {
      setError("Your wallet balance is too low for this payment.");
      return;
    }
    move(scheduleMode ? "schedule" : "pin");
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recipient || !wallet?.data || !amountIsValid || inFlight.current) return;
    const pin = String(new FormData(event.currentTarget).get("pin") || "");
    if (!/^\d{4}$/.test(pin)) {
      setError("Enter your four-digit wallet PIN.");
      return;
    }
    inFlight.current = true;
    setError("");
    try {
      const result = await send({
        senderWalletId: wallet.data._id,
        receiverWalletId: match?.wallet || recipient.wallet,
        amount: numericAmount,
        pin,
        ...(planId ? { planId } : {}),
      }).unwrap();
      if (!result.success || !result.data) {
        setError(result.message || "Payment could not be completed.");
        return;
      }
      setReceipt(result.data);
    } catch (failure) {
      const detail = failure as { data?: { message?: string } };
      setError(detail.data?.message || "Payment could not be completed. Try again.");
    } finally {
      inFlight.current = false;
    }
  }

  if (receipt) return <PaymentReceipt direct transaction={receipt} transfer={!scanned} saveNote={demo ? async note => {
    await saveNote({ id: receipt._id, note }).unwrap();
  } : undefined} />;

  function back() {
    if (inFlight.current) return;
    if (step === "pin" || step === "schedule") move("amount");
    else if (step === "recipient" || planId || scanned || preset) {
      navigate(planId || scheduleMode ? "/user/plans" : scanned ? "/user/scan" : "/user/overview");
    } else move("recipient");
  }

  async function scheduleTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recipient || inFlight.current) return;
    const date = new Date(scheduledAt);
    if (!Number.isFinite(date.getTime()) || date <= new Date()) {
      setError("Choose a future date and time.");
      return;
    }
    inFlight.current = true;
    setError("");
    try {
      await schedule({ kind: "scheduled", contact: match?.wallet || recipient.wallet, amount: numericAmount, date: date.toISOString() }).unwrap();
      navigate("/user/plans?tab=scheduled");
    } catch (failure) {
      setError((failure as { data?: { message?: string } }).data?.message || "Could not schedule this transfer.");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <main className={paymentScreen}>
      <PaymentHeader title={step === "pin" ? "Confirm payment" : scheduleMode ? "Schedule transfer" : scanned ? "Scan & Pay" : "Send money"} back={back}
        action={step === "recipient" ? <Button type="button" aria-label="Enter a wallet ID" variant="ghost" size="icon" onClick={() => { setShowManual(!showManual); setSearch(""); setRecipient(null); setOnlyFavorites(false); }}><Plus /></Button> : undefined} />

      {step === "recipient" ? (
        <section className={paymentStep}>
          <label className="relative block">
            <span className="sr-only">Search recipients</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input type="search" maxLength={80} value={search} onChange={event => { setSearch(event.target.value); setRecipient(null); }}
              placeholder={showManual ? "Enter wallet ID or phone" : "Search contact"} className="h-13 rounded-xl bg-card pl-11" />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="group" aria-label="Filter recipients">
            <Button type="button" size="sm" className={!onlyFavorites ? "bg-card shadow-sm" : "text-muted-foreground"} variant="ghost" aria-pressed={!onlyFavorites} onClick={() => { setOnlyFavorites(false); setRecipient(null); }}>All</Button>
            <Button type="button" size="sm" className={onlyFavorites ? "bg-card shadow-sm" : "text-muted-foreground"} variant="ghost" aria-pressed={onlyFavorites} onClick={() => { setOnlyFavorites(true); setRecipient(null); }}>Favorites</Button>
          </div>
          {isFetching ? <p className="mt-4 px-2 text-sm text-muted-foreground" role="status">Searching…</p> :
            visibleContacts.length ? (
              <ul className="max-h-[min(53svh,25rem)] space-y-2 overflow-y-auto p-0.5">
                {visibleContacts.map(person => (
                  <li key={person._id} className="flex items-center gap-1 rounded-2xl border border-border bg-card px-2">
                    <button type="button" aria-pressed={recipient?.wallet === person.wallet} onClick={() => setRecipient({ wallet: person.wallet, name: person.name, picture: person.picture })}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-accent">
                      <PaymentPortrait name={person.name} picture={person.picture} />
                      <span className="min-w-0"><span className="block truncate font-medium">{person.name}</span><span className="block text-xs text-muted-foreground">Wallet ending {person.wallet.slice(-4)}</span></span>
                    </button>
                    {favoriteKey && <Button type="button" variant="ghost" size="icon" aria-label={"Favorite " + person.name} aria-pressed={favorites.includes(person.wallet)} onClick={() => toggleFavorite(person.wallet)}><Star aria-hidden="true" className={favorites.includes(person.wallet) ? "size-5 fill-current text-primary" : "size-5"} /></Button>}
                  </li>
                ))}
              </ul>
            ) : !manualWallet && <p className="px-2 text-sm text-muted-foreground">{onlyFavorites ? "No matching favorites." : "No matching recipient."}</p>}
          <Button type="button" className={paymentAction} disabled={!nextRecipient || isFetching} onClick={() => {
            if (nextRecipient) { setRecipient(nextRecipient); move("amount"); }
          }}>Continue</Button>
        </section>
      ) : step === "amount" ? (
        <form onSubmit={review} className={paymentStep}>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <PaymentPortrait name={recipientName} picture={recipientPicture} />
            <div className="min-w-0"><p className="break-words font-bold">{recipientName}</p>
              {recipient && <p className="text-sm text-muted-foreground">Wallet ending {recipient.wallet.slice(-4)}</p>}</div>
          </div>
          <PaymentAmount value={amount} onChange={value => { setAmount(value); setError(""); }} readOnly={Boolean(planId)} />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className={paymentAction} disabled={loadingWallet || !amount}>Continue</Button>
        </form>
      ) : step === "schedule" ? (
        <form onSubmit={scheduleTransfer} className={paymentStep}>
          <label className="grid gap-2 text-sm font-semibold">Date and time
            <Input type="datetime-local" required value={scheduledAt} onChange={event => setScheduledAt(event.target.value)} className="min-h-12 bg-card" />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className={paymentAction} disabled={scheduling}>{scheduling ? "Saving…" : "Schedule transfer"}</Button>
        </form>
      ) : (
        <form onSubmit={confirm} className={paymentStep}>
          <p className="rounded-xl border border-border bg-card p-3 text-center text-sm">
            {recipientName} · <strong>{formatWalletAmount(numericAmount)}</strong>
          </p>
          <PaymentPin busy={sending} error={error} label={scanned ? "Confirm payment" : "Confirm transfer"} />
        </form>
      )}
    </main>
  );
}
