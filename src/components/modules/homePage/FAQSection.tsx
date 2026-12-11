import { Minus, Plus } from "lucide-react";

const questions = [
  ["How do I open the demo wallet?", "Select Demo sign-in to open the sample wallet directly. You can explore the wallet without creating an account."],
  ["How do I send money?", "Open Send money, look up a recipient by name, phone number, or wallet ID, and enter the amount. Check the details and confirm with your wallet PIN."],
  ["Which bills can I pay?", "The demo supports mobile recharge, electricity, internet, and other bills. Choose a service, enter an account reference and amount, then confirm the payment."],
  ["Where can I see a receipt?", "Open Activity and select a payment to see its amount, date, status, and transaction reference. Use the filters to narrow down the list."],
  ["Does the demo move real money?", "The demo uses sample funds. Payments update only your demo wallet in this browser."],
];

export default function FAQSection() {
  return (
    <section className="border-t border-border bg-card" aria-labelledby="home-faq">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-9 sm:py-12 lg:px-12">
        <h2 id="home-faq" className="mb-3 text-2xl font-bold tracking-tight sm:mb-5 sm:text-3xl">Frequently asked questions</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details className="group" key={question} name="nimble-home-faq">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md py-3 text-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-4 sm:text-base [&::-webkit-details-marker]:hidden">
                <span className="grid size-5 shrink-0 place-items-center text-muted-foreground" aria-hidden="true">
                  <Plus className="size-4 group-open:hidden" />
                  <Minus className="hidden size-4 group-open:block" />
                </span>
                <span>{question}</span>
                <span className="min-w-4 flex-1 self-center border-t border-border" aria-hidden="true" />
              </summary>
              <p className="max-w-3xl pb-4 pl-8 text-sm leading-relaxed text-muted-foreground sm:pl-9">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
