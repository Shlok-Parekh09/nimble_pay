import {
  Armchair, BadgePercent, Bike, CalendarDays, CarFront, CircleDollarSign, Coffee, CreditCard,
  Droplet, Film, Gamepad2, Gift, HeartPulse, Laptop, ListChecks, Package, Plane,
  RadioTower, ReceiptText, ShieldCheck, ShoppingBag, Smartphone, Store, Ticket,
  TrainFront, Truck, Tv, Wifi, Zap, type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { PaymentService } from "@/constants/paymentServices";
import "@/service-design.css";

const palettes = {
  cobalt: ["#13285d", "#edfbff", "#2a50ae"],
  violet: ["#2f185e", "#f7efff", "#673eb6"],
  amber: ["#492112", "#fff3d8", "#a04e24"],
  teal: ["#0b423f", "#e2fbf4", "#086e62"],
  raspberry: ["#4f1945", "#fff0f4", "#9c3461"],
  ocean: ["#103c61", "#e5f9ff", "#16688e"],
} as const;

type ServiceDesign = {
  palette: keyof typeof palettes;
  headline: string;
  choices: string;
  main: LucideIcon;
  detail: LucideIcon;
};

export const serviceDesigns: Record<PaymentService | "wallet", ServiceDesign> = {
  electricity: { palette: "amber", headline: "Pay your power bill", choices: "Select a power provider", main: Zap, detail: ReceiptText },
  internet: { palette: "cobalt", headline: "Pay your internet bill", choices: "Select an internet provider", main: Wifi, detail: RadioTower },
  water: { palette: "ocean", headline: "Pay your water bill", choices: "Select a water provider", main: Droplet, detail: ReceiptText },
  television: { palette: "violet", headline: "Renew your TV subscription", choices: "Select a TV provider", main: Tv, detail: Film },
  games: { palette: "violet", headline: "Top up your game", choices: "Select a game pass", main: Gamepad2, detail: Zap },
  mobile: { palette: "cobalt", headline: "Recharge a phone", choices: "Select a contact", main: Smartphone, detail: Zap },
  merchant: { palette: "teal", headline: "Pay a local shop", choices: "Select a nearby store", main: Store, detail: Coffee },
  voucher: { palette: "raspberry", headline: "Pay for a gift voucher", choices: "Select a gift voucher", main: Gift, detail: Ticket },
  bill: { palette: "ocean", headline: "Pay a bill by reference", choices: "Select a sample bill", main: ReceiptText, detail: ListChecks },
  shopping: { palette: "raspberry", headline: "Pay for an online order", choices: "Select a shop", main: ShoppingBag, detail: Package },
  travel: { palette: "cobalt", headline: "Pay for a trip", choices: "Select a travel provider", main: Plane, detail: TrainFront },
  events: { palette: "raspberry", headline: "Pay for your tickets", choices: "Select an event", main: Film, detail: Ticket },
  health: { palette: "teal", headline: "Pay your health premium", choices: "Select a health policy", main: HeartPulse, detail: ShieldCheck },
  device: { palette: "violet", headline: "Pay for phone cover", choices: "Select a phone policy", main: Smartphone, detail: ShieldCheck },
  motor: { palette: "ocean", headline: "Pay for two-wheeler cover", choices: "Select a motor policy", main: Bike, detail: ShieldCheck },
  car: { palette: "cobalt", headline: "Pay your car premium", choices: "Select a car policy", main: CarFront, detail: ShieldCheck },
  insurance: { palette: "teal", headline: "Pay an insurance premium", choices: "Select a policy", main: ShieldCheck, detail: ReceiptText },
  fastag: { palette: "teal", headline: "Recharge your FASTag anytime", choices: "Select a toll tag", main: Truck, detail: RadioTower },
  electronics: { palette: "ocean", headline: "Pay for electronics", choices: "Select an electronics shop", main: Laptop, detail: Zap },
  installments: { palette: "violet", headline: "Pay an installment", choices: "Select an installment", main: CalendarDays, detail: Armchair },
  offers: { palette: "amber", headline: "Explore wallet offers", choices: "Select an offer", main: BadgePercent, detail: Gift },
  wallet: { palette: "violet", headline: "Add money to your wallet", choices: "Select a funding source", main: CreditCard, detail: CircleDollarSign },
};

export function serviceStyle(design: ServiceDesign): CSSProperties {
  const [ink, paper, accent] = palettes[design.palette];
  return {
    "--service-ink": ink, "--service-paper": paper, "--service-accent": accent,
  } as CSSProperties;
}

export type IllustratedService = Exclude<PaymentService, "mobile">;
type Sheet = "utilities" | "lifestyle" | "protection";

export const serviceIntros = {
  electricity: { art: ["utilities", 0], action: "Pay electricity bill", description: "Choose your power provider or enter a meter number." },
  internet: { art: ["utilities", 1], action: "Pay internet bill", description: "Find your broadband provider or use your subscriber ID." },
  water: { art: ["utilities", 2], action: "Pay water bill", description: "Use your water account number to start a payment." },
  television: { art: ["utilities", 3], action: "Renew TV subscription", description: "Choose your TV provider or enter a subscriber ID." },
  games: { art: ["utilities", 4], action: "Choose a game pass", description: "Pick a game pass or use your player ID." },
  merchant: { art: ["utilities", 5], action: "Find a store", description: "Choose a nearby store or enter its merchant code." },
  voucher: { art: ["lifestyle", 0], action: "Choose a voucher", description: "Pick a gift voucher and pay from your wallet." },
  bill: { art: ["lifestyle", 1], action: "Enter bill reference", description: "Use the reference printed on your bill." },
  shopping: { art: ["lifestyle", 2], action: "Pay for an order", description: "Choose a shop or enter your order number." },
  travel: { art: ["lifestyle", 3], action: "Choose a travel provider", description: "Pay for a flight or rail booking using its reference number." },
  health: { art: ["lifestyle", 4], action: "Pay health premium", description: "Choose a health policy or enter your policy number." },
  device: { art: ["lifestyle", 5], action: "Pay for phone cover", description: "Use your policy number to pay for device protection." },
  motor: { art: ["protection", 0], action: "Pay for two-wheeler cover", description: "Choose a motor policy or enter your policy number." },
  car: { art: ["protection", 1], action: "Pay car premium", description: "Use your car insurance policy number to start." },
  insurance: { art: ["protection", 2], action: "Choose an insurance policy", description: "Select a policy or enter your existing policy number." },
  electronics: { art: ["protection", 3], action: "Choose an electronics shop", description: "Use your order number to pay a shop." },
  installments: { art: ["protection", 4], action: "Pay an installment", description: "Choose an installment or enter its account reference." },
  offers: { art: ["protection", 5], action: "View offers", description: "Choose a sample voucher to see the offer price." },
  events: { description: "Pay for cinema tickets or book upcoming live events in just a few taps." },
  fastag: { description: "Recharge your existing tag or buy a new FASTag for your vehicle in a few taps." },
} satisfies Record<IllustratedService, { description: string; action?: string; art?: readonly [Sheet, number] }>;

export function ServiceIllustration({ service }: { service: IllustratedService }) {
  if (service === "fastag") return <div aria-hidden="true" className="relative aspect-[1.45] w-full overflow-hidden rounded-2xl" data-artwork="fastag">
    <img src="/wallet-fastag-reference.png" alt="" width={1342} height={3104} className="absolute -top-[72%] left-0 h-auto w-full" />
  </div>;

  if (service === "events") return <div aria-hidden="true" className="relative aspect-[1.86] w-full overflow-hidden rounded-2xl" data-artwork="events">
    <img src="/wallet-movie-reference.png" alt="" width={1664} height={2441} className="absolute -top-[38%] left-0 h-auto w-full" />
  </div>;

  const [sheet, cell] = serviceIntros[service].art;
  return <div aria-hidden="true" className="service-scene w-full" data-artwork={service} style={{
    backgroundImage: 'url("/service-art/' + sheet + '.jpg")',
    backgroundPosition: (cell % 3) * 50 + "% " + Math.floor(cell / 3) * 100 + "%",
  }} />;
}
