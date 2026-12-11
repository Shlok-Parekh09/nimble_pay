import { SettingsArtwork, WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { getWalletLocale, saveWalletLocale, walletLanguages } from "@/utils/walletLocale";
import { useState } from "react";

export default function WalletLanguage() {
  const [locale, setLocale] = useState(getWalletLocale);
  const [error, setError] = useState(false);
  return <WalletSettingsScreen title="Language" back="/user/profile">
    <form className="space-y-5 pt-3" aria-label="Wallet language">
      {walletLanguages.map(({ group, options }) => <fieldset key={group} className="min-w-0">
        <legend className="mb-2 font-bold">{group}</legend>
        <div className="divide-y divide-border border-b border-border">
          {options.map(option => <label key={option.locale} className="relative flex min-h-[4.15rem] cursor-pointer items-center justify-between gap-2 rounded-sm text-[1.04rem] hover:bg-accent focus-within:outline-2 focus-within:outline-ring">
            <span>{option.label}</span>
            <input className="sr-only" type="radio" name="wallet-language" value={option.locale} checked={locale === option.locale} onChange={() => {
              try { saveWalletLocale(option.locale); setLocale(option.locale); setError(false); }
              catch { setError(true); }
            }} />
            <SettingsArtwork name={locale === option.locale ? "checked" : "unchecked"} size={38} />
          </label>)}
        </div>
      </fieldset>)}
      {error && <p role="alert" className="text-sm text-destructive">Language preference could not be saved on this device.</p>}
      <p className="sr-only">This preference changes date and number formatting in wallet activity and Analytics.</p>
    </form>
  </WalletSettingsScreen>;
}
