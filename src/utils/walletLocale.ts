export const walletLanguages = [
  { group: "Suggested Languages", options: [
    { locale: "en-GB", label: "English (UK)" },
    { locale: "en-US", label: "English" },
    { locale: "id-ID", label: "Bahasa Indonesia" },
  ] },
  { group: "Other Languages", options: [
    { locale: "zh-CN", label: "Chinese" },
    { locale: "hr-HR", label: "Croatian" },
    { locale: "cs-CZ", label: "Czech" },
    { locale: "da-DK", label: "Danish" },
    { locale: "fil-PH", label: "Filipino" },
  ] },
] as const;

const key = "nimble-wallet-locale";
export type WalletLocale = (typeof walletLanguages)[number]["options"][number]["locale"];

export function getWalletLocale(): WalletLocale {
  try {
    const saved = localStorage.getItem(key);
    for (const group of walletLanguages) {
      for (const option of group.options) if (option.locale === saved) return option.locale;
    }
  } catch { /* Use the default when browser storage is unavailable. */ }
  return "en-GB";
}

export function saveWalletLocale(locale: WalletLocale) {
  localStorage.setItem(key, locale);
}
