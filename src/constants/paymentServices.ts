import type { SettingsIconName } from "@/components/WalletSettingsScreen";

type SampleOption = { name: string; reference: string; amount: number };
type Service = { label: string; reference: string; icon: SettingsIconName; options: readonly SampleOption[] };

export const paymentServices = {
  electricity: { label: "Electricity", reference: "Meter or account number", icon: "electricity", options: [
    { name: "City Power", reference: "PWR-2047", amount: 620 }, { name: "Solar Grid", reference: "SOL-1193", amount: 450 },
  ] },
  water: { label: "Water Bill", reference: "Water account number", icon: "water", options: [
    { name: "City Water", reference: "WTR-1943", amount: 225 }, { name: "Harbor Water", reference: "HBR-4820", amount: 315 },
  ] },
  television: { label: "Television", reference: "Subscriber ID", icon: "television", options: [
    { name: "Skyline TV", reference: "SKY-1420", amount: 350 }, { name: "Local Cable", reference: "CBL-9001", amount: 275 },
  ] },
  games: { label: "Games", reference: "Player ID", icon: "games", options: [
    { name: "Arcade Credits", reference: "PLY-8921", amount: 150 }, { name: "Adventure Pass", reference: "PLY-5612", amount: 299 },
  ] },
  internet: { label: "Internet", reference: "Subscriber ID", icon: "internet", options: [
    { name: "City Fiber", reference: "NET-3418", amount: 599 }, { name: "Home Broadband", reference: "NET-4682", amount: 449 },
  ] },
  mobile: { label: "Mobile top-up", reference: "Mobile number", icon: "mobile", options: [] },
  merchant: { label: "Nearby Stores", reference: "Merchant code", icon: "merchant", options: [
    { name: "Corner Market", reference: "SHOP-5041", amount: 180 }, { name: "Daybreak Cafe", reference: "CAFE-4410", amount: 125 },
  ] },
  voucher: { label: "Voucher", reference: "Voucher recipient", icon: "deals", options: [
    { name: "Coffee Gift Card", reference: "GIFT-1039", amount: 250 }, { name: "Bookshop Voucher", reference: "GIFT-8025", amount: 500 },
  ] },
  bill: { label: "Other Bill", reference: "Bill reference", icon: "install", options: [
    { name: "Community Fee", reference: "BILL-8104", amount: 325 }, { name: "Membership Fee", reference: "BILL-9251", amount: 199 },
  ] },
  shopping: { label: "Online Shopping", reference: "Order number", icon: "shopping", options: [
    { name: "Studio Home", reference: "ORD-1847", amount: 699 }, { name: "Canvas & Co", reference: "ORD-3182", amount: 499 },
  ] },
  travel: { label: "Travel & Flight", reference: "Booking reference", icon: "water", options: [
    { name: "City Rail", reference: "RAIL-1014", amount: 420 }, { name: "Bluebird Air", reference: "AIR-2606", amount: 2499 },
  ] },
  events: { label: "Events & Movies", reference: "Booking reference", icon: "television", options: [
    { name: "Weekend Cinema", reference: "CIN-5182", amount: 250 }, { name: "Live at the Park", reference: "TKT-3012", amount: 390 },
  ] },
  health: { label: "Health Insurance", reference: "Policy number", icon: "health", options: [
    { name: "Everyday Health", reference: "MED-2408", amount: 599 }, { name: "Family Cover", reference: "MED-3730", amount: 899 },
  ] },
  device: { label: "Mobile Insurance", reference: "Policy number", icon: "mobile", options: [
    { name: "Screen Cover", reference: "DEV-5419", amount: 199 }, { name: "Device Plus", reference: "DEV-2805", amount: 349 },
  ] },
  motor: { label: "Motor Insurance", reference: "Policy number", icon: "assurance", options: [
    { name: "Two-Wheeler Cover", reference: "MTR-2210", amount: 399 }, { name: "Roadside Cover", reference: "MTR-4826", amount: 549 },
  ] },
  car: { label: "Car Insurance", reference: "Policy number", icon: "car", options: [
    { name: "City Car Cover", reference: "CAR-2264", amount: 749 }, { name: "Extended Car Cover", reference: "CAR-6048", amount: 1099 },
  ] },
  insurance: { label: "Buy Insurance", reference: "Policy number", icon: "assurance", options: [
    { name: "Everyday Protection", reference: "POL-0627", amount: 349 }, { name: "Travel Cover", reference: "POL-3206", amount: 299 },
  ] },
  fastag: { label: "Get FASTag", reference: "Vehicle registration", icon: "car", options: [
    { name: "City Toll Tag", reference: "MH01AB2047", amount: 300 }, { name: "Highway Tag", reference: "DL01CD5813", amount: 500 },
  ] },
  electronics: { label: "Electronics", reference: "Order number", icon: "electricity", options: [
    { name: "Tech Corner", reference: "TECH-6102", amount: 749 }, { name: "Sound Studio", reference: "TECH-4187", amount: 999 },
  ] },
  installments: { label: "Installments", reference: "Installment account", icon: "install", options: [
    { name: "Home Essentials", reference: "INST-2307", amount: 799 }, { name: "Device Installment", reference: "INST-6064", amount: 599 },
  ] },
  offers: { label: "Cashback & Offers", reference: "Offer reference", icon: "deals", options: [
    { name: "Cafe voucher", reference: "CAFE-OFFER", amount: 125 }, { name: "Movie voucher", reference: "MOVIE-OFFER", amount: 199 },
  ] },
} as const satisfies Record<string, Service>;

export type PaymentService = keyof typeof paymentServices;

export function isPaymentService(value: string): value is PaymentService {
  return Object.hasOwn(paymentServices, value);
}

export const fastagPurchaseAmount = 500;

export function normalizeFastagRegistration(value: string) {
  const registration = value.toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z0-9]{6,12}$/.test(registration) && /[A-Z]/.test(registration) && /\d/.test(registration)
    ? registration : "";
}
