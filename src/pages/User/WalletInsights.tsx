import { ActivityArtwork, ActivityRow, activityAmount, activityScreen } from "@/components/PaymentActivity";
import { Button } from "@/components/ui/button";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useMyTransactionsQuery } from "@/redux/features/transaction/transactions.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import { getWalletLocale } from "@/utils/walletLocale";
import { useState } from "react";
import { Link } from "react-router";

const windows = [7, 30, 365] as const;
const ranges = ["Weekly", "Monthly", "Yearly"];
const dateText = (date: Date) => date.toLocaleDateString(getWalletLocale(), { day: "numeric", month: "short", year: "numeric" });

function ActivityDonut({ subscriptions, transfers, payments }: { subscriptions: number; transfers: number; payments: number }) {
  const slices = [
    { label: "Payments", value: payments, color: "#299af0", ink: "#081221" },
    { label: "Subscriptions", value: subscriptions, color: "#70bf27", ink: "#142109" },
    { label: "Transfers", value: transfers, color: "#ff492e", ink: "#200800" },
  ];
  const total = subscriptions + transfers + payments;
  const positioned = slices.map((slice, index) => {
    const previous = slices.slice(0, index).reduce((sum, entry) => sum + entry.value, 0);
    const start = total ? previous / total * 100 : 0;
    const end = total ? (previous + slice.value) / total * 100 : 0;
    const angle = (start + end) / 100 * Math.PI;
    return { ...slice, start, end, x: 50 + 37 * Math.sin(angle), y: 50 - 37 * Math.cos(angle) };
  });

  return <div className="space-y-5"><div role="img" aria-label={total
    ? slices.map(slice => slice.label + " " + activityAmount(slice.value)).join(", ")
    : "No activity in this period"}
    className="relative mx-auto aspect-square w-[min(69vw,16rem)] rounded-full"
    style={{ background: total ? "conic-gradient(" + positioned.map(slice => slice.color + " " + slice.start + "% " + slice.end + "%").join(",") + ")" : "var(--muted)" }}>
    <span aria-hidden="true" className="absolute inset-1/4 grid place-items-center rounded-full bg-background px-3 text-center text-xs text-muted-foreground">{!total && "No activity"}</span>
    {positioned.filter(slice => slice.end - slice.start >= 10).map(slice => <span key={slice.label} aria-hidden="true"
      className="absolute -translate-x-1/2 -translate-y-1/2 text-xs font-medium tabular-nums" style={{ left: slice.x + "%", top: slice.y + "%", color: slice.ink }}>
      {slice.value.toLocaleString(getWalletLocale(), { maximumFractionDigits: 2 })}
    </span>)}
  </div>
    {total > 0 && <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-medium">
      {positioned.filter(slice => slice.value > 0).map(slice => <li key={slice.label} className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
        {slice.label}: {activityAmount(slice.value)}
      </li>)}
    </ul>}
  </div>;
}

export default function WalletInsights() {
  const [range, setRange] = useState<(typeof windows)[number]>(7);
  const [chart, setChart] = useState<"bars" | "donut">("donut");
  const { data: user } = useUserInfoQuery();
  const { data: wallet } = useMyWalletQuery();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - range + 1);
  const { currentData: data, isFetching, isError, refetch } = useMyTransactionsQuery({ startDate: start.toISOString(), sort: "-createdAt", limit: 100, page: 1 });
  const userId = user?.data?._id;
  const rows = (data?.data || []).filter(tx => tx.status === "COMPLETED");
  const income = rows.filter(tx => userId && tx.receiver?._id === userId && tx.sender?._id !== userId).reduce((sum, tx) => sum + tx.amount, 0);
  const expenses = rows.filter(tx => userId && tx.sender?._id === userId && tx.receiver?._id !== userId).sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));
  const spent = expenses.reduce((sum, tx) => sum + tx.amount, 0);
  const transfers = expenses.filter(tx => tx.type === "TRANSFER" && tx.receiver?.email !== "bills@example.test").reduce((sum, tx) => sum + tx.amount, 0);
  const subscriptions = expenses.filter(tx => tx.receiver?.email === "bills@example.test" && /subscription|monthly premium/i.test(tx.receiver.name)).reduce((sum, tx) => sum + tx.amount, 0);

  const bucketCount = range === 365 ? 12 : range === 30 ? 6 : 7;
  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const begin = new Date(start);
    begin.setDate(start.getDate() + Math.floor(index * range / bucketCount));
    const end = new Date(start);
    end.setDate(start.getDate() + Math.floor((index + 1) * range / bucketCount));
    const amount = expenses.filter(tx => new Date(tx.createdAt) >= begin && new Date(tx.createdAt) < end).reduce((sum, tx) => sum + tx.amount, 0);
    return { label: begin.toLocaleDateString(getWalletLocale(), range === 7 ? { weekday: "short" } : { day: "numeric", month: "short" }), amount };
  });
  const largest = Math.max(1, ...buckets.map(bucket => bucket.amount));

  return <main className={activityScreen + " space-y-3.5 lg:max-w-5xl"}>
    <header className="relative flex min-h-10 items-center justify-center px-11">
      <h1 className="text-center text-[1.35rem] font-bold tracking-tight">Analytics</h1>
      <Link to="/user/transaction-history" aria-label="Transaction history" className="absolute right-0 grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><ActivityArtwork name="calendar" size={46} /></Link>
    </header>

    <div className="flex min-h-13 items-center justify-between gap-2">
      <div className="min-w-0"><p className="text-sm leading-tight">Total Wallet Balance</p><p className="mt-1 break-words text-xl font-bold tracking-tight tabular-nums">{wallet?.data ? activityAmount(wallet.data.balance) : "\u2014"}</p></div>
      <div className="wallet-activity-segments flex shrink-0 gap-1 rounded-xl p-1.5" role="group" aria-label="Chart type">
        <Button type="button" variant="ghost" className={"h-9 w-13 px-0 " + (chart === "bars" ? "bg-card" : "")} aria-label="Bar chart" aria-pressed={chart === "bars"} onClick={() => setChart("bars")}><ActivityArtwork name="bars" size={46} /></Button>
        <Button type="button" variant="ghost" className={"h-9 w-13 px-0 " + (chart === "donut" ? "bg-card" : "")} aria-label="Donut chart" aria-pressed={chart === "donut"} onClick={() => setChart("donut")}><ActivityArtwork name="donut" size={46} /></Button>
      </div>
    </div>

    <div className="wallet-activity-segments grid grid-cols-3 gap-1 rounded-xl p-1" role="group" aria-label="Date range">
      {windows.map((days, index) => <Button key={days} type="button" variant="ghost"
        className={"min-h-10 rounded-[.7rem] px-1 font-bold " + (days === range ? "bg-card text-foreground" : "text-muted-foreground")}
        aria-pressed={days === range} onClick={() => setRange(days)}>{ranges[index]}</Button>)}
    </div>

    {isError ? <Button variant="outline" onClick={() => refetch()}>Retry loading insights</Button> : isFetching && !data ? <p role="status" className="p-5 text-center text-sm text-muted-foreground">Loading activity...</p> : <>
      <div className="grid grid-cols-2 gap-3 pt-1 sm:gap-8">
        <div className="flex min-h-18 items-center gap-1 rounded-xl bg-[#d5e3ff] px-2 dark:bg-accent"><ActivityArtwork name="incomeTile" size={43} /><div className="min-w-0"><p className="text-sm text-muted-foreground">Income</p><p className="break-words text-sm font-bold tabular-nums">{activityAmount(income)}</p></div></div>
        <div className="flex min-h-18 items-center gap-1 rounded-xl bg-[#d5e3ff] px-2 dark:bg-accent"><ActivityArtwork name="expenseTile" size={43} /><div className="min-w-0"><p className="text-sm text-muted-foreground">Expenses</p><p className="break-words text-sm font-bold tabular-nums">{activityAmount(spent)}</p></div></div>
      </div>

      <div className="lg:grid lg:grid-cols-[1.08fr_.92fr] lg:items-start lg:gap-5">
      <section aria-label={chart === "bars" ? "Money out over time" : "Spending breakdown"} className="pt-10 pb-12 lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:px-5 lg:py-7">
        {chart === "donut" ? <ActivityDonut subscriptions={subscriptions} transfers={transfers} payments={Math.max(0, spent - transfers - subscriptions)} /> :
          <ul className="flex items-end gap-1.5 sm:gap-2" aria-label="Money out by date">{buckets.map(bucket => <li key={bucket.label} className="grid min-w-0 flex-1 justify-items-center gap-1" title={bucket.label + ": " + activityAmount(bucket.amount)}><span className="sr-only">{bucket.label}: {activityAmount(bucket.amount)}</span><div aria-hidden="true" className="wallet-chart-grid flex h-53 w-full items-end justify-center border-b border-border sm:h-64"><div className="w-3/4 bg-primary" style={{height: (100 * bucket.amount / largest) + "%"}} /></div>{(range === 7 || range === 30) && <span aria-hidden="true" className="text-center text-[.65rem] text-muted-foreground">{bucket.label}</span>}</li>)}</ul>}
        {(data?.meta?.total ?? 0) > 100 && <p className="mt-3 text-xs text-muted-foreground">Showing totals for the first 100 matching records.</p>}
      </section>

      <section aria-labelledby="recent-expenses" className="lg:rounded-3xl lg:border lg:border-border lg:bg-card/45 lg:p-5">
        <h2 id="recent-expenses" className="text-base font-bold">Recent Expenses</h2>
        {expenses.length ? <ul className="mt-3 space-y-2">{expenses.slice(0, 4).map(tx => <li key={tx._id} className="rounded-xl border border-border"><ActivityRow
          name={tx.receiver?.name || "Wallet payment"} picture={tx.receiver?.picture} subtitle={dateText(new Date(tx.createdAt))}
          amount={"−" + activityAmount(tx.amount)} badge={"Order ID: •••" + tx.transactionId.slice(-5)} tone="receipt"
          to={"/user/transaction-history?q=" + encodeURIComponent(tx.transactionId)} /></li>)}</ul> :
          <p className="mt-3 rounded-xl bg-card p-4 text-sm text-muted-foreground">No expenses in this period.</p>}
      </section>
      </div>
    </>}
  </main>;
}
