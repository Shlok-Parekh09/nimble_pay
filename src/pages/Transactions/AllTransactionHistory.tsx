"use client";

import { useState } from "react";

import { AllPaginationControls } from "@/components/modules/transaction/AllPaginationControls";
import { AllTransactionFilters } from "@/components/modules/transaction/AllTransactionFilters";
import { AllTransactionTable } from "@/components/modules/transaction/AllTransactionTable";
import { useAllTransactionHistoryQuery } from "@/redux/features/transaction/transactions.api";
import type { ITransactionQuery } from "@/types/transaction.type";

export default function AllTransactionsPage() {
  const [filters, setFilters] = useState<ITransactionQuery>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);

  const { data, isLoading } = useAllTransactionHistoryQuery({
    ...filters,
    page: currentPage,
    limit,
  });

  const handleFilter = (newFilters: Partial<ITransactionQuery>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilters({});
    setCurrentPage(1);
  };

  const totalPage = data?.meta?.totalPage || 1;

  return (
    <main className="w-full min-w-0 max-w-7xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold">All Transactions</h1>

      <div className="rounded-2xl border border-border bg-card p-4"><AllTransactionFilters onFilter={handleFilter} onReset={handleReset} /></div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card"><AllTransactionTable data={data?.data || []} isLoading={isLoading} /></div>

      {totalPage > 1 && (
        <AllPaginationControls
          currentPage={currentPage}
          totalPage={totalPage}
          onPageChange={setCurrentPage}
        />
      )}
    </main>
  );
}
