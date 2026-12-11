import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatWalletAmount } from "@/utils/walletCurrency";
import type { ITransaction } from "@/types";
import { Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { paymentAction, paymentScreen, paymentStep } from "./PaymentFlow";
import PaymentSuccessArtwork from "./PaymentSuccessArtwork";
import ReceiptNote from "./ReceiptNote";

export default function PaymentReceipt({ transaction, onAgain, transfer, saveNote, direct = false }: { transaction: ITransaction; onAgain?: () => void; transfer?: boolean; saveNote?: (note: string) => Promise<void>; direct?: boolean }) {
  const [showReceipt, setShowReceipt] = useState(direct);
  const topUp = transaction.type === "DEPOSIT";

  if (!showReceipt) return (
    <>
      <div aria-hidden="true" className={paymentScreen + " pt-6 text-center"}>
        <p className="text-xl font-bold">Confirm payment</p>
        <p className="mt-8 text-2xl font-bold">Enter your PIN</p>
        <div className="mt-4 flex justify-center gap-3">{Array.from({ length: 4 }, (_, index) => <span key={index} className="size-13 rounded-xl border border-foreground/15 bg-card" />)}</div>
      </div>
      <Dialog open onOpenChange={open => { if (!open) setShowReceipt(true); }}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-sm">
          <PaymentSuccessArtwork />
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-xl text-primary">{topUp ? "Top-up successful!" : transfer ? "Transfer successful!" : "Payment successful!"}</DialogTitle>
            <DialogDescription>{topUp ? "Funds were added to your wallet." : "Your payment is complete."}</DialogDescription>
          </DialogHeader>
          <div className="mx-auto grid w-full max-w-60 gap-2">
            <Button className="rounded-full" onClick={() => setShowReceipt(true)}>View E-Receipt</Button>
            <Button asChild variant="secondary" className="rounded-full"><Link to="/user/overview">Home</Link></Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );

  return (
    <section className={"wallet-receipt-enter mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-4 text-center text-foreground shadow-lg sm:p-6 " + (direct ? paymentStep : "")} aria-labelledby="receipt-title">
      <h1 id="receipt-title" className="mb-4 text-lg font-semibold" tabIndex={-1} ref={heading => { heading?.focus(); }}>Payment receipt</h1>
      <div className="rounded-2xl px-4 pb-4 pt-2 sm:px-6">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-accent text-primary ring-8 ring-accent/45"><Check className="size-9" aria-hidden="true" /></span>
        <p className="mt-5 text-xl font-bold text-primary">{transaction.type === "DEPOSIT" ? "Top-up complete" : "Payment complete"}</p>
        <p className="mt-1 break-words text-3xl font-bold tabular-nums">{formatWalletAmount(transaction.amount)}</p>
        <dl className="mt-5 space-y-2 border-t border-dashed border-[#bdd1e9] pt-4 text-left text-sm">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><dt>{transaction.type === "DEPOSIT" ? "Added to" : "Paid to"}</dt><dd className="break-words text-right font-semibold">{transaction.receiver.name}</dd></div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><dt>Transaction</dt><dd className="break-all text-right">{transaction.transactionId}</dd></div>
          {(topUp || transaction.receiver.email === "bills@example.test") && transaction.reference && <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><dt>{topUp ? "Funding" : "Reference"}</dt><dd className="break-words text-right">{transaction.reference}</dd></div>}
        </dl>
        </div>
        <div className={direct ? "mt-auto grid gap-3" : "mx-4 mb-4 grid gap-2 sm:mx-6"}>
          {saveNote && <ReceiptNote initialNote={transaction.note} save={saveNote} />}
          <Button asChild className={direct ? paymentAction : "rounded-full"}><Link to="/user/overview">Done</Link></Button>
          {onAgain && <Button type="button" variant="ghost" onClick={onAgain} className="text-[#422d97] hover:bg-[#e9f2ff] hover:text-[#422d97]">Pay again</Button>}
        </div>
    </section>
  );
}
