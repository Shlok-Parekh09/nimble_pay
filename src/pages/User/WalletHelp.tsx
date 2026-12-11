import { Input } from "@/components/ui/input";
import { SettingsArtwork, WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { useState } from "react";
import { Link, useLocation } from "react-router";

const topics = [
  { id: "about", title: "What is Nimble Wallet?", text: "Nimble Wallet is a local demo for sending, requesting, and tracking payments. You can open a sample wallet and explore the payment flow without using a real bank account." },
  { id: "payments", title: "How do I use Nimble Wallet?", text: "Choose a recipient, enter an amount, then review and confirm the payment with your wallet PIN.", path: "/user/send-money", action: "Send money" },
  { id: "receipt", title: "Where can I find a receipt?", text: "Open History and search by recipient or transaction reference. Select a payment to view its details.", path: "/user/transaction-history", action: "Open History" },
  { id: "funds", title: "Is Nimble Wallet free to try?", text: "The demo uses sample funds. You can add funds to the demo wallet card or try a mobile recharge.", path: "/user/cash-in", action: "Open Top Up" },
  { id: "pin", title: "How do I change my wallet PIN?", text: "Use your current wallet PIN to set a new four-digit PIN from Profile.", path: "/user/change-pin", action: "Change PIN" },
] as const;

export default function WalletHelp() {
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(topics[0].id);
  const term = search.trim().toLowerCase();
  const matches = topics.filter(topic => (topic.title + " " + topic.text).toLowerCase().includes(term));

  return <WalletSettingsScreen title="Help & Support" back={location.state?.from === "services" ? "/user/services" : "/user/profile"}>
    <div className="space-y-5 px-1.5 pt-5">
      <label className="relative block">
        <span className="sr-only">Search wallet help</span>
        <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2"><SettingsArtwork name="search" size={42} /></span>
        <Input type="search" placeholder="Search" value={search} className="h-12.5 rounded-xl bg-card pl-12" onChange={event => setSearch(event.target.value)} />
      </label>
      <div className="space-y-2.5 px-0.5">
        {!matches.length && <p role="status" className="rounded-xl bg-card px-4 py-3 text-sm text-muted-foreground">No matching help topics.</p>}
        {matches.map(topic => <section key={topic.id} className="rounded-xl bg-card">
          <h2><button type="button" aria-expanded={open === topic.id} aria-controls={"wallet-help-" + topic.id}
            className="min-h-10 w-full rounded-xl px-4 py-2 text-left text-sm font-bold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => setOpen(open === topic.id ? null : topic.id)}>{topic.title}</button></h2>
          <div hidden={open !== topic.id} id={"wallet-help-" + topic.id} className="px-5 pt-2 pb-4 text-sm leading-snug text-muted-foreground">
            <p>{topic.text}</p>
            {"path" in topic && <Link to={topic.path} className="mt-2 inline-block font-semibold text-primary hover:underline">{topic.action}</Link>}
          </div>
        </section>)}
      </div>
    </div>
  </WalletSettingsScreen>;
}
