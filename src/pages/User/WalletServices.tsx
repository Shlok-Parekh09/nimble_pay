import { Input } from "@/components/ui/input";
import { SettingsArtwork, type SettingsIconName } from "@/components/WalletSettingsScreen";
import { serviceDesigns, serviceStyle } from "@/components/ServiceArtwork";
import { PaymentHeader } from "@/components/PaymentFlow";
import { topUpScreen } from "@/components/TopUpCardPicker";
import { paymentServices, type PaymentService } from "@/constants/paymentServices";
import { Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

type Tile = { key: PaymentService | "wallet"; label: string; icon: SettingsIconName; path: string };
const wallet: Tile = { key: "wallet", label: "E-Wallet", icon: "wallet", path: "/user/cash-in" };

function service(key: PaymentService, label?: string): Tile {
  const details = paymentServices[key];
  return { key, label: label ?? details.label, icon: details.icon, path: "/user/pay/" + key };
}

const groups = [
  { label: "Bills & Recharge", items: [
    service("electricity"), service("internet"), service("water"), wallet,
    service("games"), service("television"), service("merchant", "Merchant"), service("mobile", "Mobile Recharge"),
  ] },
  { label: "Insurance", items: [service("health", "Health"), service("device", "Mobile"), service("motor", "Motor"), service("car", "Car"), service("insurance", "Assurance")] },
  { label: "Shopping & Travel", items: [
    service("shopping"), service("travel"), service("events"), service("fastag"), service("electronics"),
    service("offers", "Deals"), service("voucher"), service("installments"), service("bill"),
  ] },
];

export default function WalletServices() {
  const [search, setSearch] = useState("");
  const demo = !import.meta.env.VITE_BASE_API_URL;
  const available = demo ? groups : [{ label: "Wallet", items: [wallet] }];
  const term = search.trim().toLowerCase();
  const filtered = available.map(group => ({ ...group, items: group.items.filter(item =>
    (group.label + " " + item.label).toLowerCase().includes(term),
  ) })).filter(group => group.items.length);

  return <main className={topUpScreen}>
    <PaymentHeader title="All Services" back="/user/overview" action={
      <Link to="/user/help" state={{ from: "services" }} aria-label="Help & Support" className="grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
        <SettingsArtwork name="chat" size={46} />
      </Link>
    } />
    <div className="relative mt-4 rounded-2xl bg-card shadow-sm">
      <Search aria-hidden="true" className="absolute top-1/2 left-3 size-5 -translate-y-1/2 text-primary" />
      <Input type="search" aria-label="Search services" placeholder="Search services" value={search} onChange={event => setSearch(event.target.value)} className="h-13 rounded-2xl bg-card pl-10" />
    </div>
    <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:items-start">
      {filtered.map(({ label, items }, index) => <section key={label}
        className="rounded-3xl border border-border bg-card p-3 shadow-sm sm:p-4"
        aria-labelledby={"service-group-" + index}>
        <h2 id={"service-group-" + index} className="border-b border-border px-1 pt-1 pb-3 text-lg font-bold tracking-tight">{label}</h2>
        <ul className="mt-2.5 grid grid-cols-4 gap-x-1 gap-y-3 sm:gap-x-2">
          {items.map(item => <li className="min-w-0" key={item.path}>
            <Link to={item.path} state={{ from: "services" }} style={serviceStyle(serviceDesigns[item.key])}
              className="service-directory-tile flex h-full min-h-22 min-w-0 flex-col items-center gap-1.5 rounded-xl px-0.5 py-1.5 text-center text-xs leading-tight font-bold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring sm:text-sm">
              <span className="service-tint grid size-12 place-items-center rounded-2xl sm:size-14"><SettingsArtwork name={item.icon} size={44} /></span>
              <span className="break-words">{item.label}</span>
            </Link>
          </li>)}
        </ul>
      </section>)}
      {!filtered.length && <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">No matching services.</p>}
    </div>
  </main>;
}
