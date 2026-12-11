import { PaymentHeader, PaymentPin, PaymentPortrait, TopUpAction, paymentForm, paymentScreen } from "@/components/PaymentFlow";
import PaymentReceipt from "@/components/PaymentReceipt";
import { TopUpCardPicker, topUpScreen } from "@/components/TopUpCardPicker";
import type { CardDesign } from "@/components/ReferenceCardFace";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SettingsArtwork } from "@/components/WalletSettingsScreen";
import { demoPhoneContacts } from "@/constants/demoContacts";
import { paymentServices } from "@/constants/paymentServices";
import { useMyTransactionsQuery, usePayDemoBillMutation } from "@/redux/features/transaction/transactions.api";
import { useAllUserQuery } from "@/redux/features/user/user.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import type { ITransaction } from "@/types";
import { walletCurrencySymbol } from "@/utils/walletCurrency";
import { ChevronDown, CircleAlert, Play } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";

type Contact = { name: string; phone: string; picture?: string };

const sampleRecent = demoPhoneContacts.slice(0, 3);
const sampleDirectory = demoPhoneContacts.slice(3);

function ContactList({ contacts, onSelect }: { contacts: Contact[]; onSelect: (contact: Contact) => void }) {
  return <ul className="space-y-2">
    {contacts.map(contact => <li key={contact.phone}>
      <button type="button" className="flex min-h-17 w-full items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 text-left hover:border-primary/35 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring" onClick={() => onSelect(contact)}>
        <PaymentPortrait name={contact.name} picture={contact.picture} />
        <span className="min-w-0"><span className="block truncate text-sm font-semibold sm:text-base">{contact.name}</span><span className="block text-xs text-muted-foreground sm:text-sm">{contact.phone}</span></span>
      </button>
    </li>)}
  </ul>;
}

const phonePattern = /^\+?\d{7,16}$/;

export default function PhoneTopUp() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [step, setStep] = useState<"contacts" | "amount" | "pin">("contacts");
  const [design, setDesign] = useState<CardDesign>("peach");
  const [selected, setSelected] = useState<Contact>();
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ITransaction>();
  const [dialog, setDialog] = useState<"card" | "help">("card");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showRecent, setShowRecent] = useState(true);
  const [pay, { isLoading }] = usePayDemoBillMutation();
  const { data: wallet } = useMyWalletQuery();
  const { currentData: directory, isFetching } = useAllUserQuery({ role: "USER", limit: 50 }, { skip: step !== "contacts" });
  const { data: activity } = useMyTransactionsQuery({ page: 1, limit: 50, sort: "-createdAt" }, { skip: step !== "contacts" });
  const pending = useRef(false);

  const localContacts = (directory?.data ?? []).flatMap((person): Contact[] =>
    person.phone && person.isActive === "ACTIVE" ? [{ name: person.name, phone: person.phone, picture: person.picture }] : []);
  const knownContacts = [...sampleRecent, ...sampleDirectory, ...localContacts];
  const recentNumbers = [...new Set((activity?.data ?? [])
    .filter(tx => tx.status === "COMPLETED" && tx.receiver?.email === "bills@example.test" && tx.receiver?.name === paymentServices.mobile.label)
    .map(tx => tx.reference || "").filter(number => phonePattern.test(number)))].slice(0, 3);
  const recent = recentNumbers.length ? recentNumbers.map(number => knownContacts.find(contact => contact.phone === number) || { name: number, phone: number }) : sampleRecent;
  const term = search.trim().toLowerCase();
  const shownContacts = [...sampleDirectory, ...localContacts, ...(term ? sampleRecent : [])].filter(contact =>
    (contact.name + " " + contact.phone).toLowerCase().includes(term));
  const cardProps = { design, onChange: setDesign, balance: wallet?.data?.balance, ending: wallet?.data?.walletNumber.slice(-4) };

  function openDialog(kind: "card" | "help") {
    setDialog(kind);
    setDialogOpen(true);
  }

  function choose(contact?: Contact) {
    setSelected(contact);
    setPhone(contact?.phone || "");
    setError("");
    setStep("amount");
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reference = phone.replace(/[\s()-]/g, "");
    if (!phonePattern.test(reference)) { setError("Enter a valid mobile number."); return; }
    setPhone(reference);
    setError("");
    setStep("pin");
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setError("");
    try {
      const pin = String(new FormData(event.currentTarget).get("pin") || "");
      const result = await pay({ service: "mobile", reference: phone, amount: Number(amount), pin }).unwrap();
      setReceipt(result.data);
    } catch (failure) {
      setError((failure as { data?: { message?: string } }).data?.message || "Phone top-up could not be completed.");
    } finally { pending.current = false; }
  }

  function back() {
    if (pending.current) return;
    setError("");
    if (step === "pin") setStep("amount");
    else if (step === "amount") setStep("contacts");
    else navigate(state?.from === "services" ? "/user/services" : "/user/cash-in");
  }

  if (receipt) return <PaymentReceipt transaction={receipt} onAgain={() => {
    setReceipt(undefined); setSelected(undefined); setPhone(""); setAmount(""); setStep("contacts");
  }} />;

  return <main className={step === "pin" ? paymentScreen : topUpScreen}>
    <PaymentHeader title={step === "pin" ? "Confirm payment" : "Top Up to Phone"} back={back} action={step === "amount" &&
      <Button type="button" size="icon" variant="ghost" className="rounded-full" aria-label="About demo phone top-ups" onClick={() => openDialog("help")}><CircleAlert className="size-5" aria-hidden="true" /></Button>} />

    {step === "contacts" && <div className="mt-4 grid min-w-0 gap-5 lg:grid-cols-[.92fr_1.08fr] lg:items-start lg:gap-7">
      <section aria-labelledby="topup-card-title" className="min-w-0 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <h2 id="topup-card-title" className="mb-3 text-lg font-bold">Select Card</h2>
        <TopUpCardPicker {...cardProps} />
      </section>
      <div className="min-w-0 space-y-5 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <section aria-labelledby="topup-recent-title">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="topup-recent-title" className="text-lg font-bold">Recent Contacts</h2>
            <Button type="button" size="icon" variant="ghost" aria-label={showRecent ? "Hide recent contacts" : "Show recent contacts"} aria-expanded={showRecent} onClick={() => setShowRecent(!showRecent)}><Play className={"size-4 fill-current text-muted-foreground transition-transform " + (showRecent ? "rotate-90" : "")} aria-hidden="true" /></Button>
          </div>
          {showRecent && <ContactList contacts={recent} onSelect={choose} />}
        </section>
        <section aria-labelledby="topup-contacts-title">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="topup-contacts-title" className="text-lg font-bold">From My Contacts</h2>
            <Button type="button" size="icon" variant="ghost" aria-label={showSearch ? "Close contact search" : "Search contacts"} aria-expanded={showSearch} onClick={() => { setSearch(""); setShowSearch(!showSearch); }}><SettingsArtwork name="search" size={48} /></Button>
          </div>
          {showSearch && <Input aria-label="Search contacts" placeholder="Search contacts" type="search" value={search} onChange={event => setSearch(event.target.value)} className="mb-3 h-12 rounded-xl bg-card" autoFocus />}
          {shownContacts.length ? <ContactList contacts={shownContacts} onSelect={choose} /> : <p className="rounded-xl bg-card px-3 py-4 text-sm text-muted-foreground">{isFetching ? "Loading contacts..." : "No matching contacts."}</p>}
          <Button type="button" variant="outline" className="mt-3 w-full rounded-full" onClick={() => choose()}>Enter a mobile number</Button>
        </section>
      </div>
    </div>}

    {step === "amount" && <form onSubmit={review} className="mt-5 grid min-h-[max(30rem,calc(100svh-8rem))] min-w-0 grid-rows-[auto_1fr] gap-6 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-none lg:items-start lg:gap-7">
      <div className="min-w-0 space-y-5 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <section className="space-y-2"><h2 className="font-bold">From</h2>
          <button type="button" aria-label="Change demo card" onClick={() => openDialog("card")} className="flex min-h-17 w-full items-center gap-3 rounded-2xl bg-card p-2.5 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
            <span data-design={design} className="reference-card-face flex h-11 w-17 shrink-0 items-end rounded-lg p-1.5 text-[.55rem] font-bold text-white" aria-hidden="true">DEMO</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Nimble Wallet Card</span><span className="block text-xs text-muted-foreground">{cardProps.ending ? "\u2022\u2022\u2022\u2022 " + cardProps.ending : "Demo card"}</span></span>
            <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </section>
        <section className="space-y-2"><h2 className="font-bold">To</h2>
          {selected ? <div className="flex min-h-17 items-center gap-3 rounded-2xl bg-card p-2.5">
            <PaymentPortrait name={selected.name} picture={selected.picture} />
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{selected.name}</span><span className="block text-xs text-muted-foreground">{selected.phone}</span></span>
            <button type="button" aria-label="Remove selected contact" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring" onClick={() => { setSelected(undefined); setPhone(""); setError(""); setStep("contacts"); }}>
              <img src="/wallet-topup-remove.png" alt="" width={47} height={47} className="size-10 rounded-full" />
            </button>
          </div> : <Input aria-label="Mobile number" name="reference" type="tel" value={phone} required onChange={event => setPhone(event.target.value)} maxLength={24} placeholder="Mobile number" className="h-12 rounded-xl bg-card" />}
        </section>
      </div>
      <div className="flex min-w-0 min-h-47 flex-col gap-4 lg:min-h-58 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <label className="grid gap-3 font-bold">Amount
          <span className="flex items-center gap-1 border-b border-input text-lg text-muted-foreground"><span aria-hidden="true">{walletCurrencySymbol}</span><Input name="amount" aria-label="Amount" type="number" inputMode="decimal" min=".01" max={Math.min(wallet?.data?.dailyLimit ?? 25000, 25000)} step=".01" required
            value={amount} onChange={event => setAmount(event.target.value)} placeholder="Amount" className="h-12 border-0 bg-transparent px-0 text-lg font-bold shadow-none focus-visible:ring-0 dark:bg-transparent" /></span>
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <TopUpAction />
      </div>
    </form>}

    {step === "pin" && <form className={paymentForm} onSubmit={confirm}><PaymentPin error={error} busy={isLoading} /></form>}

    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-sm">
        <DialogHeader><DialogTitle>{dialog === "card" ? "Select Card" : "Demo phone top-up"}</DialogTitle><DialogDescription>{dialog === "card" ? "These card designs use the same demo wallet balance." : "Use demo funds to try confirming a mobile recharge."}</DialogDescription></DialogHeader>
        {dialog === "card" && <TopUpCardPicker {...cardProps} />}
        <Button type="button" className="rounded-full" onClick={() => setDialogOpen(false)}>{dialog === "card" ? "Use this card" : "Done"}</Button>
      </DialogContent>
    </Dialog>
  </main>;
}
