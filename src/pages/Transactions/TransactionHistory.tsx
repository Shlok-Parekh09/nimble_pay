import { ActivityArtwork, ActivityHeader, ActivityRow, ActivitySummary, ActivityTabs, activityAmount, activityDate, activityScreen } from "@/components/PaymentActivity";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useLazyMyTransactionsQuery, useMyTransactionsQuery } from "@/redux/features/transaction/transactions.api";
import type { ITransaction, ITransactionQuery, TransactionType } from "@/types/transaction.type";
import { walletCurrency } from "@/utils/walletCurrency";
import { downloadCsv } from "@/utils/downloadCsv";
import { useRef, useState, type FormEvent } from "react";
import { useLocation, useSearchParams } from "react-router";

const types = [
  ["TRANSFER", "Transfers and bills"], ["CASH_IN", "Cash in"], ["CASH_OUT", "Cash out"],
  ["DEPOSIT", "Deposits"], ["WITHDRAW", "Withdrawals"],
] as const;
const statusText = (value: string) => value.toLowerCase().replaceAll("_", " ");
const initialQuery = { page: 1, limit: 25, sort: "-createdAt" } as const;

export default function TransactionHistory() {
  const [params, setParams] = useSearchParams();
  const term = params.get("q")?.slice(0, 80) || "";
  const { pathname } = useLocation();

  return <HistoryScreen key={term} term={term} agent={pathname.startsWith("/agent/")} onReset={() => setParams({}, { replace: true })} />;
}

function HistoryScreen({ term, agent, onReset }: { term: string; agent: boolean; onReset: () => void }) {
  const { data: user } = useUserInfoQuery();
  const [query, setQuery] = useState<ITransactionQuery>({ ...initialQuery, searchTerm: term || undefined });
  const [selected, setSelected] = useState<ITransaction | null>(null);
  const [filters, setFilters] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const downloading = useRef(false);
  const { currentData: data, isFetching, isError, refetch } = useMyTransactionsQuery(query);
  const [fetchPage] = useLazyMyTransactionsQuery();
  const rows = data?.data ?? [];
  const page = query.page ?? 1;
  const total = data?.meta?.total ?? rows.length;
  const totalPages = data?.meta?.totalPage ?? 1;
  const isIncoming = (tx: ITransaction) => tx.receiver?._id === user?.data?._id;
  const name = (tx: ITransaction) => (isIncoming(tx) ? tx.sender?.name : tx.receiver?.name) || "Wallet transaction";
  const fieldClass = "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm";

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const start = String(values.get("start") || "");
    const end = String(values.get("end") || "");
    if (start && end && start > end) {
      const endField = event.currentTarget.elements.namedItem("end") as HTMLInputElement;
      endField.setCustomValidity("End date must be on or after the start date.");
      endField.reportValidity();
      return;
    }
    setQuery({ ...initialQuery, sort: query.sort, searchTerm: String(values.get("search") || "").trim() || undefined,
      type: (values.get("type") || undefined) as TransactionType | undefined, startDate: start || undefined, endDate: end || undefined });
    setFilters(false);
  }

  async function exportHistory() {
    if (downloading.current || !total) return;
    downloading.current = true;
    setExporting(true);
    setDownloadError("");
    try {
      const request = { ...query, page: 1, limit: 100 };
      const first = await fetchPage(request).unwrap();
      const records = [...first.data];
      for (let next = 2; next <= (first.meta?.totalPage ?? 1); next++) {
        const result = await fetchPage({ ...request, page: next }).unwrap();
        records.push(...result.data);
      }
      downloadCsv("nimble-history.csv", ["Transaction ID", "Date", "Name", "Direction", "Type", "Amount (" + walletCurrency + ")", "Status", "Reference"],
        records.map(tx => [tx.transactionId, tx.createdAt, name(tx), isIncoming(tx) ? "Income" : "Expense", tx.type, tx.amount, tx.status, tx.reference || ""]));
    } catch {
      setDownloadError("Could not download transactions. Try again.");
    } finally {
      downloading.current = false;
      setExporting(false);
    }
  }

  return <main className={activityScreen + " space-y-3"}>
    <ActivityHeader back={agent ? "/agent/overview" : "/user/overview"} actions={<>
      <Button type="button" variant="ghost" size="icon" className="size-8" title={query.sort === "createdAt" ? "Show newest first" : "Show oldest first"}
        aria-label={query.sort === "createdAt" ? "Show newest first" : "Show oldest first"}
        onClick={() => setQuery({ ...query, page: 1, sort: query.sort === "createdAt" ? "-createdAt" : "createdAt" })}><ActivityArtwork name="sort" size={46} /></Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-8" aria-label="History options"><ActivityArtwork name="more" size={46} /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setFilters(true)}>Search and filter</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { setQuery(initialQuery); setFilters(false); onReset(); }}>Reset filters</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>} />
    {!import.meta.env.VITE_BASE_API_URL && !agent && <ActivityTabs active="history" />}
    <ActivitySummary showing={rows.length} total={total} busy={exporting} disabled={isFetching} onDownload={() => void exportHistory()} />
    {downloadError && <p role="alert" className="text-sm text-destructive">{downloadError}</p>}

    <section aria-label="Transactions" aria-busy={isFetching} className="space-y-3">
      {isError ? <div className="rounded-xl bg-card p-5 text-center"><p className="mb-3">History could not be loaded.</p><Button variant="outline" onClick={() => refetch()}>Retry</Button></div> :
        isFetching && !data ? <p className="p-6 text-center text-muted-foreground" role="status">Loading transactions...</p> :
        !rows.length ? <p className="rounded-xl bg-card p-5 text-sm text-muted-foreground">No matching transactions.</p> :
        <ul className="space-y-3">{rows.map(tx => {
          const incoming = isIncoming(tx);
          const completed = tx.status === "COMPLETED";
          const picture = tx.type === "DEPOSIT" && incoming ? user?.data?.picture : (incoming ? tx.sender : tx.receiver)?.picture;
          return <li key={tx._id}><ActivityRow name={name(tx)} picture={picture} subtitle={activityDate(tx.createdAt)} amount={activityAmount(tx.amount)}
            badge={completed ? incoming ? "Income" : "Expense" : statusText(tx.status)}
            tone={completed ? incoming ? "income" : "expense" : "neutral"} onClick={() => setSelected(tx)} /></li>;
        })}</ul>}
      {totalPages > 1 && <div className="flex items-center justify-between gap-2 pt-1">
        <Button variant="outline" size="sm" disabled={isFetching || page <= 1} onClick={() => setQuery({ ...query, page: page - 1 })}>Previous</Button>
        <span className="text-xs text-muted-foreground">Page {page} of {totalPages}</span>
        <Button variant="outline" size="sm" disabled={isFetching || page >= totalPages} onClick={() => setQuery({ ...query, page: page + 1 })}>Next</Button>
      </div>}
    </section>

    <Dialog open={filters} onOpenChange={setFilters}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader><DialogTitle>Search and filter</DialogTitle></DialogHeader>
        <form className="grid gap-3" onSubmit={applyFilters}>
          <label className="grid gap-1 text-sm font-medium">Search<Input name="search" type="search" maxLength={80} defaultValue={query.searchTerm} placeholder="Name or reference" /></label>
          <label className="grid gap-1 text-sm font-medium">Type<select name="type" defaultValue={query.type || ""} className={fieldClass}>
            <option value="">All types</option>{types.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid min-w-0 gap-1 text-sm font-medium">From<input name="start" type="date" className={fieldClass} defaultValue={query.startDate} onChange={event => (event.currentTarget.form?.elements.namedItem("end") as HTMLInputElement | null)?.setCustomValidity("")} /></label>
            <label className="grid min-w-0 gap-1 text-sm font-medium">To<input name="end" type="date" className={fieldClass} defaultValue={query.endDate} onChange={event => event.currentTarget.setCustomValidity("")} /></label>
          </div>
          <Button type="submit" className="rounded-full">Apply filters</Button>
        </form>
      </DialogContent>
    </Dialog>

    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader><DialogTitle>Transaction details</DialogTitle></DialogHeader>
        {selected && <>
          <div className="rounded-xl bg-accent p-4"><p className="break-words text-sm font-semibold">{name(selected)}</p><p className="mt-1 text-3xl font-bold tabular-nums">{activityAmount(selected.amount)}</p></div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-sm [&_dd]:break-words [&_dd]:text-right [&_dt]:text-muted-foreground">
            <dt>Status</dt><dd className="capitalize">{statusText(selected.status)}</dd>
            <dt>Date</dt><dd>{activityDate(selected.createdAt)}</dd>
            <dt>Transaction ID</dt><dd className="break-all">{selected.transactionId}</dd>
            {selected.reference && <><dt>Reference</dt><dd>{selected.reference}</dd></>}
            {selected.note && <><dt>Note</dt><dd>{selected.note}</dd></>}
            {selected.fee > 0 && <><dt>Fee</dt><dd>{activityAmount(selected.fee)}</dd></>}
          </dl>
          <Button className="rounded-full" onClick={() => setSelected(null)}>Done</Button>
        </>}
      </DialogContent>
    </Dialog>
  </main>;
}
