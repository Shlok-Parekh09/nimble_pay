import type { ReactNode } from "react";
import { Link } from "react-router";

const tiles = [
  "electricity", "internet", "water", "wallet", "games", "television",
  "merchant", "install", "health", "mobile", "car", "assurance",
  "shopping", "deals", "chat", "back", "bell", "financial",
  "nonFinancial", "security", "checked", "unchecked", "search",
] as const;

export type SettingsIconName = typeof tiles[number];

export function SettingsArtwork({ name, size = 48 }: { name: SettingsIconName; size?: number }) {
  const tile = tiles.indexOf(name);
  return <span aria-hidden="true" className="wallet-settings-icon block shrink-0" style={{
    width: size, height: size, backgroundPosition: (tile % 6) * 20 + "% " + Math.floor(tile / 6) * 100 / 3 + "%",
  }} />;
}

export function WalletSettingsScreen({ title, back, action, children }: { title: string; back: string; action?: ReactNode; children: ReactNode }) {
  return <main className="mx-auto w-full min-w-0 max-w-[31rem]">
    <header className="relative flex min-h-11 items-center justify-center px-11">
      <Link to={back} aria-label="Back" className="absolute -left-1.5 grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><SettingsArtwork name="back" size={44} /></Link>
      <h1 className="text-center text-[1.35rem] leading-tight font-bold tracking-tight">{title}</h1>
      {action && <span className="absolute -right-1.5">{action}</span>}
    </header>
    {children}
  </main>;
}
