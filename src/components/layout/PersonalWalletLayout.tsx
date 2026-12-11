import Logo from "@/assets/icons/Logo";
import { WalletReferenceIcon } from "@/components/WalletReferenceIcon";
import { ArrowLeft } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router";

const mainTabs = [
  { title: "Home", to: "/user/overview", icon: "home", activeIcon: "homeActive" },
  { title: "Insights", to: "/user/insights", icon: "insights", activeIcon: "insightsActive" },
  { title: "Scan", to: "/user/scan" },
  { title: "Wallet", to: "/user/my-wallet", icon: "wallet", activeIcon: "walletActive" },
  { title: "Profile", to: "/user/profile", icon: "profile", activeIcon: "profileActive" },
] as const;

function WalletNavigation({ desktop = false }: { desktop?: boolean }) {
  return <nav aria-label="Wallet navigation" className={desktop ?
    "hidden h-full items-center gap-1 lg:flex" :
    "pointer-events-auto mx-auto grid min-h-17 w-full max-w-[31rem] grid-cols-5 items-center gap-0.5 border-t border-border bg-card px-3 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_#2f205309] sm:rounded-3xl sm:border"}>
    {mainTabs.map(tab => {
      const { title, to } = tab;
      const raised = title === "Scan";
      const payInstead = raised && import.meta.env.VITE_BASE_API_URL;
      const label = payInstead ? "Pay" : title;
      let styling = desktop
        ? "flex min-h-10 items-center justify-center gap-1 rounded-xl px-2 text-sm font-semibold hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-primary xl:px-3"
        : "grid min-h-12 place-items-center rounded-full aria-[current=page]:text-primary";
      if (raised) styling += desktop ? " text-primary" : " -translate-y-6 mx-auto size-16 bg-primary text-primary-foreground shadow-[0_4px_9px_#1b0e4d45]";
      else if (!desktop) styling += " hover:bg-accent";
      return <NavLink end={title !== "Profile"} key={to} to={payInstead ? "/user/send-money" : to} aria-label={label} className={styling + " focus-visible:outline-2 focus-visible:outline-ring"}>
        {({ isActive }) => <>
          {raised ? <img className={desktop ? "size-8 rounded-full" : "size-full rounded-full"} src="/wallet-reference-scan.png" alt="" width={64} height={64} /> : <WalletReferenceIcon name={isActive ? tab.activeIcon : tab.icon} />}
          {desktop && <span>{label}</span>}
        </>}
      </NavLink>;
    })}
  </nav>;
}

export default function PersonalWalletLayout() {
  const { pathname, search } = useLocation();
  const preferences = ["/user/services", "/user/notifications", "/user/language", "/user/help", "/user/legal", "/user/change-password", "/user/forgot-password"].includes(pathname);
  const cardEditor = pathname === "/user/my-wallet" && new URLSearchParams(search).get("card") === "x";
  const servicePayment = pathname.startsWith("/user/pay/") && pathname !== "/user/pay/mobile";
  const hasTopUpBackground = pathname === "/user/cash-in" || pathname.startsWith("/user/pay/");
  const directPayment = ["/user/request", "/user/send-money", "/user/scan"].includes(pathname);
  const fullPayment = servicePayment || directPayment;
  const hasServiceHeader = pathname === "/user/services" || fullPayment;
  const activity = ["/user/transaction-history", "/user/plans"].includes(pathname);
  const focused = preferences || cardEditor || activity || directPayment || pathname.startsWith("/user/pay/") || pathname === "/user/cash-in";
  const settingsPage = ["/user/help", "/user/notifications", "/user/language", "/user/legal", "/user/profile/edit", "/user/change-password", "/user/forgot-password", "/user/change-pin"].includes(pathname);
  const parent = settingsPage ? "/user/profile" : "/user/overview";
  const back = pathname !== "/user/send-money" && pathname !== "/user/overview" && !mainTabs.some(tab => tab.to === pathname);

  return (
    <div className="personal-workspace flex min-h-svh flex-col">
      {!hasServiceHeader && <header className={"wallet-app-bar border-b border-border " + ((focused || ["/user/overview", "/user/my-wallet", "/user/profile", "/user/insights"].includes(pathname)) ? "hidden sm:block" : "")}>
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-8">
          {back ? <Link to={parent} aria-label={settingsPage ? "Back to Profile" : "Back to wallet home"} className="grid size-10 place-items-center rounded-full text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-5" aria-hidden="true" /></Link> :
            <Link to="/user/overview" className="flex items-center gap-2 text-sm font-semibold text-foreground"><Logo /> Nimble Wallet</Link>}
          {!focused && <WalletNavigation desktop />}
        </div>
      </header>}
      <div className={"mx-auto w-full wallet-screen max-w-5xl min-w-0 flex-1 px-4 pt-5 sm:px-8 sm:pt-8 " + (fullPayment ? "wallet-settings-background pb-5" : (preferences || cardEditor || hasTopUpBackground) ? "wallet-settings-background pb-12" : "pb-24 sm:pb-28 lg:pb-10")}>
        <Outlet />
      </div>
      {!focused && <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 sm:px-4 sm:pb-4 lg:hidden">
        <WalletNavigation />
      </div>}
    </div>
  );
}
