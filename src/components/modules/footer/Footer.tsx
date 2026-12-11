import Logo from "@/assets/icons/Logo";
import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-5 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold"><Logo /> Nimble Wallet</Link>
        <p className="text-sm text-muted-foreground">Demo wallet · Payments use sample funds.</p>
      </div>
    </footer>
  );
}
