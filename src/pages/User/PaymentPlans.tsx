import { ActivityArtwork, ActivityHeader, ActivityRow, ActivitySummary, ActivityTabs, activityAmount, activityDate, activityScreen } from "@/components/PaymentActivity";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useCancelPaymentPlanMutation, usePaymentPlansQuery } from "@/redux/features/transaction/transactions.api";
import type { PaymentPlan, PlanKind } from "@/types/payment-plan";
import { walletCurrency } from "@/utils/walletCurrency";
import { downloadCsv } from "@/utils/downloadCsv";
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";

export default function PaymentPlans() {
  const [params] = useSearchParams();
  const kind = params.get("tab") === "requested" ? "requested" : "scheduled";
  if (import.meta.env.VITE_BASE_API_URL) return <Navigate to="/user/overview" replace />;
  return <DemoPlans key={kind} kind={kind} />;
}

const planStatus = (plan: PaymentPlan) => plan.status === "pending" ? plan.kind === "scheduled" ? "Scheduled" : "Requested" : plan.status === "completed" ? "Completed" : "Cancelled";

function DemoPlans({ kind }: { kind: PlanKind }) {
  const [error, setError] = useState("");
  const [oldest, setOldest] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const { data: user } = useUserInfoQuery();
  const { data: response, isFetching, isError, refetch } = usePaymentPlansQuery();
  const [cancel, { isLoading: cancelling }] = useCancelPaymentPlanMutation();
  const rows = (response?.data ?? []).filter(plan => plan.kind === kind);
  if (oldest) rows.reverse();
  const pageCount = Math.max(1, Math.ceil(rows.length / 25));
  const currentPage = Math.min(page, pageCount);
  const visible = rows.slice((currentPage - 1) * 25, currentPage * 25);
  const selected = rows.find(plan => plan.id === selectedId);
  const myId = user?.data?._id;
  const isMineToPay = (plan: PaymentPlan) => plan.payer.id === myId;
  const party = (plan: PaymentPlan) => isMineToPay(plan) ? plan.payee : plan.payer;
  const date = (plan: PaymentPlan) => plan.date || plan.createdAt;
  const direction = (plan: PaymentPlan) => plan.kind === "scheduled" ? "Scheduled transfer" : isMineToPay(plan) ? "Incoming request" : "Outgoing request";

  function exportPlans() {
    downloadCsv("nimble-" + kind + ".csv", ["Plan ID", "Name", "Due date", "Created", "Direction", "Amount (" + walletCurrency + ")", "Status", "Note"],
      rows.map(plan => [plan.id, party(plan).name, plan.date || "", plan.createdAt || "", direction(plan), plan.amount, planStatus(plan), plan.note || ""]));
  }

  return <main className={activityScreen + " space-y-3"}>
    <ActivityHeader actions={<>
      <Button type="button" variant="ghost" size="icon" className="size-8" title={oldest ? "Show newest first" : "Show oldest first"} aria-label={oldest ? "Show newest first" : "Show oldest first"} onClick={() => { setOldest(!oldest); setPage(1); }}><ActivityArtwork name="sort" size={46} /></Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Payment options"><ActivityArtwork name="more" size={46} /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end"><DropdownMenuItem asChild><Link to={kind === "requested" ? "/user/request" : "/user/send-money?schedule=1"}>{kind === "requested" ? "New payment request" : "Schedule a transfer"}</Link></DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
    </>} />
    <ActivityTabs active={kind} />
    <ActivitySummary showing={visible.length} total={rows.length} disabled={isFetching} onDownload={exportPlans} />
    {isError ? <div className="rounded-xl bg-card p-5 text-center"><p className="mb-3">Payments could not be loaded.</p><Button variant="outline" onClick={() => refetch()}>Retry</Button></div> :
      isFetching && !response ? <p role="status" className="p-6 text-center text-muted-foreground">Loading payments...</p> :
      rows.length ? <ul className="space-y-3">{visible.map(plan => {
        const timestamp = date(plan);
        return <li key={plan.id}><ActivityRow name={party(plan).name} picture={party(plan).picture} subtitle={timestamp ? activityDate(timestamp) : direction(plan)} amount={activityAmount(plan.amount)} badge={planStatus(plan)}
          tone={plan.status === "pending" ? kind : plan.status === "completed" ? "completed" : "neutral"} creditAmount={kind === "requested"}
          onClick={() => { setError(""); setSelectedId(plan.id); }} /></li>;
      })}</ul> : <p className="rounded-xl bg-card p-5 text-sm text-muted-foreground">No {kind} payments yet.</p>}
    {pageCount > 1 && <div className="flex items-center justify-between gap-2 pt-1">
      <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</Button>
      <span className="text-xs text-muted-foreground">Page {currentPage} of {pageCount}</span>
      <Button variant="outline" size="sm" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</Button>
    </div>}

    <Dialog open={!!selected} onOpenChange={open => { if (!open && !cancelling) setSelectedId(""); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader><DialogTitle>{kind === "scheduled" ? "Scheduled transfer" : "Payment request"}</DialogTitle></DialogHeader>
        {selected && <>
          <div className="rounded-xl bg-accent p-4"><p className="break-words text-sm font-semibold">{party(selected).name}</p><p className="mt-1 text-3xl font-bold tabular-nums">{activityAmount(selected.amount)}</p></div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-sm [&_dd]:break-words [&_dd]:text-right [&_dt]:text-muted-foreground">
            <dt>Status</dt><dd>{planStatus(selected)}</dd>
            <dt>Type</dt><dd>{direction(selected)}</dd>
            {selected.date && <><dt>Due</dt><dd>{activityDate(selected.date)}</dd></>}
            {selected.createdAt && <><dt>Created</dt><dd>{activityDate(selected.createdAt)}</dd></>}
            {selected.note && <><dt>Note</dt><dd>{selected.note}</dd></>}
            <dt>Plan ID</dt><dd className="break-all">{selected.id}</dd>
          </dl>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="grid gap-2">
            {isMineToPay(selected) && selected.status === "pending" && (!selected.date || Date.parse(selected.date) <= Date.now()) && <Button asChild className="rounded-full"><Link to={"/user/send-money?" + new URLSearchParams({ wallet: selected.payee.wallet, plan: selected.id, amount: String(selected.amount) }).toString()}>Review and pay</Link></Button>}
            {selected.createdBy === myId && selected.status === "pending" && <Button type="button" variant="outline" className="rounded-full" disabled={cancelling} onClick={async () => {
              setError("");
              try { await cancel(selected.id).unwrap(); setSelectedId(""); }
              catch (failure) { setError((failure as { data?: { message?: string } }).data?.message || "Could not cancel this payment."); }
            }}>{cancelling ? "Cancelling..." : "Cancel payment"}</Button>}
          </div>
        </>}
      </DialogContent>
    </Dialog>
  </main>;
}
