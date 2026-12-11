import Logo from "@/assets/icons/Logo";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router";

export default function Navbar() {
  const { pathname } = useLocation();
  const section = (hash: string) => pathname === "/" ? hash : "/" + hash;
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-8 lg:px-12">
        <Link to="/" className="flex min-w-0 items-center gap-2 font-bold tracking-tight">
          <Logo /><span className="whitespace-nowrap">Nimble Wallet</span>
        </Link>
        <nav aria-label="Main navigation" className="order-3 flex w-full justify-center gap-5 pb-1 text-sm font-semibold text-muted-foreground md:order-none md:w-auto md:pb-0 lg:gap-8">
          <a href={section("#payments")} className="hover:text-primary">Payments</a>
          <a href={section("#home-faq")} className="hover:text-primary">Help</a>
        </nav>
        <Button asChild className="shrink-0 rounded-full px-3 sm:px-5">
          <Link to="/demo">Demo sign-in</Link>
        </Button>
      </div>
    </header>
  );
}
