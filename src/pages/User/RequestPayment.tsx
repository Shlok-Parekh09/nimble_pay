import { PaymentAmount, PaymentHeader, PaymentPortrait, paymentAction, paymentScreen, paymentStep } from "@/components/PaymentFlow";
import PaymentSuccessArtwork from "@/components/PaymentSuccessArtwork";
import { Button } from "@/components/ui/button";
import ReceiptNote from "@/components/ReceiptNote";
import { Input } from "@/components/ui/input";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useCreatePaymentPlanMutation, useSaveRequestNoteMutation } from "@/redux/features/transaction/transactions.api";
import { useAllUserQuery } from "@/redux/features/user/user.api";
import { formatWalletAmount } from "@/utils/walletCurrency";
import type { PaymentPlan } from "@/types/payment-plan";
import { Search, Star } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";

type Contact = { wallet: string; name: string; picture?: string };

export default function RequestPayment() {
  if (import.meta.env.VITE_BASE_API_URL) return <Navigate to="/user/overview" replace />;
  return <DemoRequest />;
}

function DemoRequest() {
  const { data: user } = useUserInfoQuery();
  const [search, setSearch] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [favoriteOverride, setFavoriteOverride] = useState<{ key: string; values: string[] }>();
  const [contact, setContact] = useState<Contact>();
  const [movingToAmount, setMovingToAmount] = useState(false);
  const [saved, setSaved] = useState<PaymentPlan>();
  const [error, setError] = useState("");
  const [create, { isLoading: sending }] = useCreatePaymentPlanMutation();
  const { currentData: directory, isFetching } = useAllUserQuery({ role: "USER", searchTerm: search.trim(), limit: 50 });
  const [saveNote] = useSaveRequestNoteMutation();
  const pending = useRef(false);

  const key = user?.data?._id ? "nimble-favorites:" + user.data._id : "";
  let favorites: string[] = [];
  if (favoriteOverride && favoriteOverride.key === key) favorites = favoriteOverride.values;
  else if (key) {
    try {
      const values: unknown = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(values)) favorites = values.filter((value): value is string => typeof value === "string");
    } catch { /* The list remains usable without browser storage. */ }
  }

  const contacts = (directory?.data ?? []).filter(person =>
    person._id !== user?.data?._id && person.wallet && person.isActive === "ACTIVE" && (!favoriteOnly || favorites.includes(person.wallet))
  );

  function toggleFavorite(wallet: string) {
    if (!key) return;
    const values = favorites.includes(wallet) ? favorites.filter(value => value !== wallet) : [...favorites, wallet];
    setFavoriteOverride({ key, values });
    try { localStorage.setItem(key, JSON.stringify(values)); } catch { /* Keep the selection in memory. */ }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contact || pending.current || saved) return;
    const fields = new FormData(event.currentTarget);
    setError("");
    pending.current = true;
    try {
      const result = await create({ kind: "requested", contact: contact.wallet, amount: Number(fields.get("amount")) }).unwrap();
      setSaved(result.data);
    } catch (failure) {
      setError((failure as { data?: { message?: string } }).data?.message || "Could not send this request.");
    } finally {
      pending.current = false;
    }
  }

  if (saved) return <main className={paymentScreen}>
    <PaymentHeader title="Request sent" back="/user/plans?tab=requested" />
    <div className={paymentStep}>
      <div className="rounded-3xl border border-border bg-card p-5 text-center">
        <PaymentSuccessArtwork />
        <p className="mt-2 text-3xl font-bold tabular-nums">{formatWalletAmount(saved.amount)}</p>
        <p className="mt-2 text-sm">Requested from <strong>{saved.payer.name}</strong></p>
        <p className="mt-3 break-all text-xs text-muted-foreground">Request ID {saved.id}</p>
      </div>
      <ReceiptNote initialNote={saved.note} save={async note => { await saveNote({ id: saved.id, note }).unwrap(); }} />
      <Button asChild className={paymentAction}><Link to="/user/plans?tab=requested">Done</Link></Button>
    </div>
  </main>;

  return <main className={paymentScreen}>
    <PaymentHeader title="Request payment" back={movingToAmount ? () => {
      if (!pending.current) {
        setMovingToAmount(false);
        setError("");
        window.scrollTo(0, 0);
      }
    } : "/user/overview"} />
    {!movingToAmount || !contact ? <section className={paymentStep}>
      <label className="relative block">
        <span className="sr-only">Search contacts</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input type="search" value={search} onChange={event => { setSearch(event.target.value); setContact(undefined); }} maxLength={80} placeholder="Search" className="h-13 rounded-xl bg-card pl-12" />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" aria-label="Filter contacts" role="group">
        {(["All", "Favorites"] as const).map(label => <Button key={label} type="button" variant="ghost" aria-pressed={favoriteOnly === (label === "Favorites")} className={favoriteOnly === (label === "Favorites") ? "bg-card" : "text-muted-foreground"} onClick={() => { setFavoriteOnly(label === "Favorites"); setContact(undefined); }}>{label}</Button>)}
      </div>
      {isFetching ? <p className="p-4 text-sm text-muted-foreground" role="status">Searching...</p> : contacts.length ? <ul className="max-h-[min(53svh,25rem)] space-y-2 overflow-y-auto p-0.5">
        {contacts.map(person => {
          const picture = person.picture;
          const favorite = favorites.includes(person.wallet);
          return <li key={person._id} className="flex items-center gap-1 rounded-2xl border border-border bg-card px-2">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-accent aria-pressed:bg-accent" aria-pressed={contact?.wallet === person.wallet} onClick={() => setContact({ wallet: person.wallet, name: person.name, picture })}>
              <PaymentPortrait name={person.name} picture={picture} />
              <span className="min-w-0"><span className="block truncate font-bold">{person.name}</span><span className="block text-sm text-muted-foreground">Wallet ending {person.wallet.slice(-4)}</span></span>
            </button>
            <Button variant="ghost" size="icon" aria-label={"Favorite " + person.name} aria-pressed={favorite} onClick={() => toggleFavorite(person.wallet)}><Star className={favorite ? "fill-amber-400 text-amber-500" : ""} /></Button>
          </li>;
        })}
      </ul> : <p className="p-4 text-sm text-muted-foreground">No matching contacts.</p>}
      <Button type="button" disabled={!contact || isFetching} className={paymentAction} onClick={() => {
        setMovingToAmount(true);
        window.scrollTo(0, 0);
      }}>Continue</Button>
    </section> : <form onSubmit={submit} className={paymentStep}>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <PaymentPortrait name={contact.name} picture={contact.picture} />
        <div className="min-w-0"><p className="break-words font-bold">{contact.name}</p>
          <p className="text-sm text-muted-foreground">Wallet ending {contact.wallet.slice(-4)}</p></div>
      </div>
      <PaymentAmount />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={sending} className={paymentAction}>{sending ? "Sending…" : "Send request"}</Button>
    </form>}
  </main>;
}
