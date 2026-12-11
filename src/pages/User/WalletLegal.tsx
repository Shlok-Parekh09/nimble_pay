import { WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { Link } from "react-router";

export default function WalletLegal() {
  return <WalletSettingsScreen title="Legal and Policy" back="/user/profile">
    <article className="space-y-7 pt-3">
      <section aria-labelledby="wallet-legal-terms" className="space-y-4">
        <h2 id="wallet-legal-terms" className="text-lg font-bold tracking-tight">1. Terms</h2>
        <div className="space-y-3 text-[.94rem] leading-snug text-muted-foreground">
          <p>Nimble Wallet is a local demonstration of a digital wallet. Transfers, payment requests, bill payments, and top-ups use sample funds in this workspace. Use sample details when trying these features.</p>
          <p>Demo wallet activity and preferences are stored on this browser. Anyone who uses the same browser profile can access the demo data. Clearing site data resets the wallet history and preferences on this device.</p>
        </div>
      </section>
      <section aria-labelledby="wallet-legal-changes" className="space-y-4">
        <h2 id="wallet-legal-changes" className="text-lg font-bold leading-tight tracking-tight">Changes to the Service and/or Terms</h2>
        <div className="space-y-3 text-[.94rem] leading-snug text-muted-foreground">
          <p>The available services depend on the version of Nimble Wallet running in this workspace. You can review the terms and privacy information from this screen as the demo is updated.</p>
          <p>For an overview of payments, wallet PINs, and receipts, open Help &amp; Support from your profile.</p>
        </div>
      </section>
      <nav aria-label="Policy documents" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary">
        <Link to="/terms-of-service" className="hover:underline">Terms of Service</Link>
        <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
      </nav>
    </article>
  </WalletSettingsScreen>;
}
