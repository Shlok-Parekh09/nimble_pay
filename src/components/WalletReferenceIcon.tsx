const icons = {
  homeActive: 0, home: 1, insights: 2, insightsActive: 3,
  wallet: 4, walletActive: 5, profile: 6, profileActive: 7,
  topWallet: 8, bell: 9, profileRow: 10, history: 11,
  scanRow: 12, theme: 13, password: 14, recovery: 15,
} as const;

export type WalletIconName = keyof typeof icons;

export function WalletReferenceIcon({ name }: { name: WalletIconName }) {
  const tile = icons[name];
  const x = (tile % 4) * 100 / 3;
  const y = Math.floor(tile / 4) * 100 / 3;

  return <span aria-hidden="true" className="wallet-reference-icon block size-8 shrink-0" style={{ backgroundPosition: x + "% " + y + "%" }} />;
}

const quickActions = { scan: 19, transfer: 123, request: 213, topUp: 300 } as const;

export function WalletQuickActionIcon({ name }: { name: keyof typeof quickActions }) {
  return <span aria-hidden="true" className="wallet-quick-action block h-[52px] w-[46px] shrink-0" style={{ backgroundPosition: -quickActions[name] + "px 0" }} />;
}
