import { Button } from "@/components/ui/button";
import { History, ReceiptText, Send } from "lucide-react";
import { Link } from "react-router";

const features = [
  { title: "Send to a wallet", copy: "Find a recipient, enter an amount, and confirm with your wallet PIN.", icon: Send },
  { title: "Pay a bill", copy: "Check the account reference and amount before confirming. A receipt is ready after payment.", icon: ReceiptText },
  { title: "Find your receipts", copy: "Search past transactions by name or reference and open the details you need.", icon: History },
];

export default function FeaturesSection() {
  return (
    <section className="border-y border-border bg-background" aria-labelledby="home-features">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="home-features" className="text-3xl font-bold tracking-tight sm:text-4xl">Everyday payments</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">From sending money to finding a receipt, everything starts in your wallet.</p>
          </div>
          <Button asChild variant="outline"><Link to="/demo">Demo sign-in</Link></Button>
        </div>
        <div className="mt-7 grid overflow-hidden rounded-2xl border border-border bg-border gap-px md:grid-cols-3">
          {features.map(({ title, copy, icon: Icon }) => (
            <article key={title} className="bg-card p-5 sm:p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary"><Icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
