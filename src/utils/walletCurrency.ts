import { getWalletLocale } from "@/utils/walletLocale";

export const walletCurrency = import.meta.env.VITE_BASE_API_URL ? "BDT" : "INR";
export const walletCurrencySymbol = walletCurrency === "INR" ? "\u20b9" : "\u09f3";

export function formatWalletAmount(value: number, currency = walletCurrency, decimals = 2) {
  return new Intl.NumberFormat(getWalletLocale(), {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
