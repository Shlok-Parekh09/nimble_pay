import { ActivityAvatar, activityAmount, activityDate } from "@/components/PaymentActivity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WalletQuickActionIcon, WalletReferenceIcon } from "@/components/WalletReferenceIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useMyTransactionsQuery } from "@/redux/features/transaction/transactions.api";
import { useMyWalletQuery } from "@/redux/features/wallet/wallet.api";
import { ArrowUpFromLine, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

const baseActions = [
  { label: "Transfer", path: "/user/send-money", art: "transfer" as const },
  { label: "Top Up", path: "/user/cash-in", art: "topUp" as const },
];
const demoActions = [
  { label: "Scan & Pay", path: "/user/scan", art: "scan" as const },
  baseActions[0],
  { label: "Request", path: "/user/request", art: "request" as const },
  baseActions[1],
];

const services = [
  { label: "Nearby Stores", path: "/user/pay/merchant" },
  { label: "Online Shopping", path: "/user/pay/shopping" },
  { label: "Travel & Flight", path: "/user/pay/travel" },
  { label: "Events & Movies", path: "/user/pay/events" },
  { label: "Buy Insurance", path: "/user/pay/insurance" },
  { label: "Get FASTag", path: "/user/pay/fastag" },
  { label: "Buy Electronic", path: "/user/pay/electronics" },
  { label: "All Services", path: "/user/services" },
];

const demo = !import.meta.env.VITE_BASE_API_URL;
const tile = "flex h-full min-h-23 w-full min-w-0 flex-col items-center gap-2 rounded-xl px-1 py-2 text-center text-xs leading-snug font-bold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring sm:text-sm";

function DiscoverIcon({ index }: { index: number }) {
  return <span className="grid size-13 shrink-0 place-items-center rounded-xl bg-card sm:size-14" aria-hidden="true">
    <span className="wallet-home-service-icon block size-10" style={{ backgroundPosition: (index % 4) * 100 / 3 + "% " + Math.floor(index / 4) * 50 + "%" }} />
  </span>;
}

export default function Overview() {
  const [visible, setVisible] = useState(false);
  const { data: account } = useUserInfoQuery();
  const { data: wallet, isLoading: loadingWallet } = useMyWalletQuery();
  const { data: activity, isFetching: loadingActivity } = useMyTransactionsQuery({ page: 1, limit: 3, sort: "-createdAt" });
  const user = account?.data;
  const initials = user?.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const rows = activity?.data ?? [];
  const actions = demo ? demoActions : [...baseActions, { label: "Cash out", path: "/user/cash-out", art: undefined }];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning," : hour < 18 ? "Good Afternoon," : "Good Evening,";

  return <main className="wallet-home space-y-6 lg:space-y-7">
    <header className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {user && <Link to="/user/profile" aria-label="Open profile" className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-ring">
          <Avatar className="size-10 sm:size-13"><AvatarImage src={user.picture} alt="" className="object-cover object-[50%_35%]" /><AvatarFallback className="text-sm font-bold text-primary">{initials}</AvatarFallback></Avatar>
        </Link>}
        <div className="min-w-0"><p className="text-sm font-medium text-muted-foreground sm:text-base">{greeting}</p>
        <h1 className="mt-0.5 break-words text-xl font-bold tracking-tight sm:text-3xl">{user?.name ? "Hello " + user.name : "Wallet home"}</h1></div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Link to="/user/my-wallet" aria-label="My wallet" className="grid size-11 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><WalletReferenceIcon name="topWallet" /></Link>
        <Link to="/user/notifications" state={{ from: "home" }} aria-label="Notifications" className="grid size-11 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><WalletReferenceIcon name="bell" /></Link>
      </div>
    </header>

    <section aria-label="Balance and payment actions" className="relative grid min-w-0 lg:grid-cols-[1.08fr_.92fr] lg:gap-5">
      <div className="wallet-home-wave relative isolate -mx-4 px-5 pt-10 sm:mx-0 sm:rounded-[1.65rem] lg:px-8 lg:pt-8 lg:pb-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-[17%] top-6 -z-10 h-30 rounded-[1.45rem] bg-[#8978f8] lg:top-4" />
        <div className="relative mx-auto flex min-h-43 max-w-[92%] flex-col justify-center rounded-[1.45rem] bg-[#6650ee] px-4 pt-5 pb-12 text-white sm:px-6 lg:max-w-none lg:pb-5">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[.95rem] leading-snug">Total Wallet Balance</p>
              <div className="mt-2 flex items-center gap-1.5 sm:gap-3">
                {loadingWallet ? <Skeleton className="h-8 w-28 bg-white/30" /> :
                  <p className="min-w-0 break-words text-[clamp(1.2rem,5.7vw,2.55rem)] leading-tight font-bold tracking-tight tabular-nums">{visible ? wallet?.data ? activityAmount(wallet.data.balance) : "Unavailable" : "********"}</p>}
                <Button type="button" variant="ghost" size="icon" aria-label={visible ? "Hide balance" : "Show balance"} onClick={() => setVisible(value => !value)} className="size-8 shrink-0 rounded-full text-white hover:bg-white/15 hover:text-white">
                  <span aria-hidden="true" className="wallet-balance-eye block h-[30px] w-8" style={{ backgroundPosition: (visible ? "100%" : "0%") + " 0" }} />
                </Button>
              </div>
            </div>
            {demo && <img src="/wallet-reference-balance-mark.png" width={73} height={54} alt="" className="h-auto w-14 shrink-0 sm:w-[4.55rem]" />}
          </div>
        </div>
      </div>

      <div className={"relative z-10 mx-auto -mt-9 grid w-full gap-1 rounded-2xl bg-card px-1.5 py-2.5 shadow-[0_8px_24px_#55429521] sm:px-3 lg:mt-0 lg:grid-cols-2 lg:gap-2 lg:self-stretch lg:rounded-[1.65rem] lg:border lg:border-border lg:p-3 " + (actions.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
        {actions.map(({ label, path, art }) => <Link key={path} to={path} className="flex min-h-21 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-0.5 py-1 text-center text-[.72rem] leading-tight font-bold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring sm:text-sm lg:gap-0">
          {art ? <WalletQuickActionIcon name={art} /> : <ArrowUpFromLine className="size-7 text-primary" aria-hidden="true" />}
          {label}
        </Link>)}
      </div>
    </section>

    <div className={"grid min-w-0 items-start gap-6 " + (demo ? "lg:grid-cols-[1.08fr_.92fr] lg:gap-5" : "")}>
      {demo && <section aria-labelledby="discover-services" className="lg:rounded-[1.6rem] lg:border lg:border-border lg:bg-card/45 lg:px-5 lg:pt-4 lg:pb-4">
        <div className="flex items-center justify-between gap-3"><h2 id="discover-services" className="text-lg font-bold tracking-tight sm:text-xl">Discover Services</h2><Link to="/user/services" className="shrink-0 text-sm font-bold text-primary hover:underline sm:text-base">See all</Link></div>
        <ul className="mt-2 grid grid-cols-4 gap-x-1 gap-y-2 sm:gap-3">
          {services.map((item, index) => {
            const content = <><DiscoverIcon index={index} /><span className="max-w-[9ch]">{item.label}</span></>;
            return <li key={item.label} className="min-w-0">
              <Link to={item.path} className={tile}>{content}</Link>
            </li>;
          })}
        </ul>
      </section>}

      <section aria-labelledby="recent-title" className="lg:rounded-[1.6rem] lg:border lg:border-border lg:bg-card/45 lg:px-5 lg:pt-4 lg:pb-4">
        <div className="flex items-center justify-between gap-3"><h2 id="recent-title" className="text-lg font-bold tracking-tight sm:text-xl">Last Transaction</h2><Link to="/user/transaction-history" className="shrink-0 text-sm font-bold text-primary hover:underline sm:text-base">See all</Link></div>
        {loadingActivity && !activity ? <Skeleton className="mt-3 h-24 w-full rounded-2xl" /> : rows.length ? (
          <ul className="mt-3 space-y-2">
            {rows.map(payment => {
              const incoming = payment.receiver?._id === user?._id;
              const other = incoming ? payment.sender : payment.receiver;
              const name = other?.name || "Wallet payment";
              const picture = payment.type === "DEPOSIT" && incoming ? user?.picture : other?.picture;
              return <li key={payment._id}><Link to={"/user/transaction-history?q=" + encodeURIComponent(payment.transactionId)} className="grid min-h-17 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring sm:gap-3">
                <ActivityAvatar name={name} picture={picture} />
                <span className="min-w-0"><span className="block truncate text-sm font-bold">{name}</span><span className="block truncate text-[.68rem] text-muted-foreground">{activityDate(payment.createdAt)}</span></span>
                <span className="min-w-0 text-right"><span className={"block whitespace-nowrap text-sm font-bold tabular-nums " + (incoming ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300")}>{(incoming ? "+" : "\u2212") + activityAmount(payment.amount)}</span>
                  <span className="block text-[.68rem] text-muted-foreground">{"ID: \u2022\u2022\u2022" + payment.transactionId.slice(-5)}</span></span>
              </Link></li>;
            })}
          </ul>
        ) : <p className="mt-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Completed payments will appear here.</p>}
        {demo && <Link to="/user/pay/offers" className="mt-3 grid min-h-19 w-full grid-cols-[auto_1fr_auto] items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring">
          <img src="/wallet-reference-cashback.png" alt="" width={62} height={44} className="w-12" />
          <span><span className="block text-sm font-bold">Cashback &amp; Offers</span><span className="block text-xs leading-snug text-muted-foreground">View available wallet offers</span></span><ChevronRight className="size-5" aria-hidden="true" />
        </Link>}
      </section>
    </div>

  </main>;
}
