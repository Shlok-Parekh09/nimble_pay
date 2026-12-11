export type PlanKind = "scheduled" | "requested";

export type PaymentPlan = {
  id: string;
  kind: PlanKind;
  payer: { id: string; name: string; wallet: string; picture?: string };
  payee: { id: string; name: string; wallet: string; picture?: string };
  createdBy: string;
  amount: number;
  date?: string;
  createdAt?: string;
  note: string;
  status: "pending" | "completed" | "cancelled";
};

export type NewPaymentPlan = {
  kind: PlanKind;
  contact: string;
  amount: number;
  date?: string;
  note?: string;
};
