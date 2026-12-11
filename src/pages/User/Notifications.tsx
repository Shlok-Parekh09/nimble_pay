import { SettingsArtwork, WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { useState } from "react";
import { useLocation } from "react-router";

const options = [
  { key: "all", label: "Show Notifications", icon: "bell" },
  { key: "payments", label: "Financial Activity", icon: "financial" },
  { key: "account", label: "Non-financial Activity", icon: "nonFinancial" },
  { key: "security", label: "Security", icon: "security" },
] as const;
const storageKey = "nimble-wallet-notification-preferences";
type Preferences = Partial<Record<(typeof options)[number]["key"], boolean>>;

export default function Notifications() {
  const location = useLocation();
  const [preferences, setPreferences] = useState<Preferences>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; }
    catch { return {}; }
  });

  return <WalletSettingsScreen title="Notification" back={location.state?.from === "home" ? "/user/overview" : "/user/profile"}>
    <section aria-labelledby="notification-settings" className="pt-4">
      <h2 id="notification-settings" className="font-bold">Set your notification</h2>
      <ul className="mt-2 divide-y divide-border border-b border-border">
        {options.map(({ key, label, icon }) => {
          const checked = preferences[key] === true;
          return <li key={key}>
            <button type="button" role="switch" aria-checked={checked} className="flex min-h-16 w-full items-center gap-2 rounded-lg pr-2 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => {
                const next = { ...preferences, [key]: !checked };
                setPreferences(next);
                try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep the preference for this session. */ }
              }}>
              <SettingsArtwork name={icon} size={38} />
              <span className="flex-1 text-[1.04rem] leading-tight">{label}</span>
              <span aria-hidden="true" className={"flex h-6 w-10 shrink-0 items-center rounded-full p-px " + (checked ? "justify-end bg-primary" : "bg-[#686578]")}>
                <span className="size-[1.375rem] rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </li>;
        })}
      </ul>
    </section>
  </WalletSettingsScreen>;
}
