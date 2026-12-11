import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatWalletAmount } from "@/utils/walletCurrency";
import { getWalletLocale } from "@/utils/walletLocale";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

const artworkNames = [
  "burger", "traveler", "portrait", "streaming", "premium", "recipient", "coffee", "music",
  "download", "sort", "more", "expense", "income", "calendar", "bars", "donut", "incomeTile", "expenseTile",
] as const;
type ArtworkName = typeof artworkNames[number];
type PaymentTab = "history" | "scheduled" | "requested";

export const activityScreen = "wallet-activity-screen mx-auto w-full min-w-0 max-w-[30rem]";

export function ActivityArtwork({ name, size = 48 }: { name: ArtworkName; size?: number }) {
  const index = artworkNames.indexOf(name);
  return <span aria-hidden="true" className="wallet-activity-art inline-block shrink-0"
    style={{ width: size, height: size, backgroundPosition: (index % 6) * 20 + "% " + Math.floor(index / 6) * 50 + "%" }} />;
}

const portraits: Record<string, ArtworkName> = {
  "mcdonald's orders": "burger",
  "netflix subscription": "streaming",
  "zara": "coffee",
  "monthly premium": "music",
};

export function ActivityAvatar({ name, picture }: { name: string; picture?: string }) {
  if (picture) return <Avatar aria-hidden="true" className="size-11 shrink-0">
    <AvatarImage src={picture} alt="" className="object-cover object-[50%_35%]" />
    <AvatarFallback>{name.trim().slice(0, 2).toUpperCase()}</AvatarFallback>
  </Avatar>;
  const portrait = portraits[name.toLowerCase()];
  return portrait ? <ActivityArtwork name={portrait} /> : <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-primary">{name.trim().slice(0, 2).toUpperCase() || <ArrowUpRight className="size-4" />}</span>;
}

export function ActivityHeader({ actions, back = "/user/overview" }: { actions: ReactNode; back?: string }) {
  return <header className="flex min-h-10 items-center gap-2">
    <Link to={back} aria-label="Back to wallet" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-5" aria-hidden="true" /></Link>
    <h1 className="flex-1 text-center text-[clamp(1rem,4.6vw,1.35rem)] leading-tight font-bold tracking-tight">In &amp; Out Payment</h1>
    <div className="flex shrink-0 items-center">{actions}</div>
  </header>;
}

const tabs = [
  { name: "History", value: "history", to: "/user/transaction-history" },
  { name: "Scheduled", value: "scheduled", to: "/user/plans?tab=scheduled" },
  { name: "Requested", value: "requested", to: "/user/plans?tab=requested" },
] as const;

export function ActivityTabs({ active }: { active: PaymentTab }) {
  return <nav aria-label="Payment views" className="wallet-activity-segments grid grid-cols-3 gap-1 rounded-xl p-1">
    {tabs.map(tab => <Link key={tab.value} to={tab.to} aria-current={active === tab.value ? "page" : undefined}
      className={"grid min-h-10 place-items-center rounded-[.7rem] text-center text-sm font-bold focus-visible:outline-2 focus-visible:outline-ring " + (active === tab.value ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground")}>{tab.name}</Link>)}
  </nav>;
}

export function ActivitySummary({ showing, total, busy = false, disabled = false, onDownload }: { showing: number; total: number; busy?: boolean; disabled?: boolean; onDownload: () => void }) {
  return <div className="flex min-h-10 items-center justify-between gap-2">
    <p className="text-sm font-bold">Showing {showing} of {total}</p>
    <Button type="button" variant="ghost" className="gap-0 px-0 text-[.95rem] font-bold text-primary hover:bg-accent hover:text-primary" disabled={busy || disabled || !total} onClick={onDownload}>
      <ActivityArtwork name="download" size={42} />{busy ? "Downloading..." : "Download"}
    </Button>
  </div>;
}

export function ActivityRow({ name, picture, subtitle, amount, badge, tone, creditAmount, onClick, to }: {
  name: string; picture?: string; subtitle: string; amount: string; badge: string;
  tone: "income" | "expense" | "scheduled" | "requested" | "completed" | "neutral" | "receipt"; creditAmount?: boolean; onClick?: () => void; to?: string;
}) {
  const className = "grid min-h-[4.65rem] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-card px-3 py-2 text-left hover:bg-accent/55 focus-visible:outline-2 focus-visible:outline-ring sm:px-4";
  const direction = tone === "income" || tone === "expense";
  const content = <>
    <ActivityAvatar name={name} picture={picture} />
    <span className="min-w-0"><span className="block truncate text-[.98rem] leading-tight font-bold">{name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{subtitle}</span></span>
    <span className="grid min-w-0 justify-items-end gap-1">
      <span className={"whitespace-nowrap text-sm leading-tight font-bold tabular-nums " + (creditAmount || tone === "income" || tone === "requested" ? "text-primary" : "text-[#d82e22] dark:text-red-300")}>{amount}</span>
      <span className={"flex items-center whitespace-nowrap " + (direction || tone === "receipt" ? "text-xs text-muted-foreground" : "wallet-activity-status rounded-md px-1.5 py-0.5 text-[.65rem] font-bold")} data-tone={tone}>
        {direction && <ActivityArtwork name={tone} size={33} />}{badge}
      </span>
    </span>
  </>;
  return to ? <Link to={to} className={className}>{content}</Link> : <button type="button" className={className} onClick={onClick}>{content}</button>;
}

export const activityAmount = (value: number) => formatWalletAmount(value);
export const activityDate = (value: string) => {
  const date = new Date(value);
  return date.toLocaleDateString(getWalletLocale(), { day: "numeric", month: "short", year: "numeric" }) + " | " + date.toLocaleTimeString(getWalletLocale(), { hour: "2-digit", minute: "2-digit" });
};
