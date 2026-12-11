import type { DemoTopUpBank } from "@/constants/demoTopUpBanks";
import type { NewPaymentPlan, PaymentPlan } from "@/types/payment-plan";
import { baseApi } from "@/redux/baseApi";
import type {
  AdminTransactionOverview,
  AgentTransactionsOverview,
  ICashInBody,
  ICashOutBody,
  IResponse,
  ISendMoneyBody,
  ITransaction,
  ITransactionQuery,
} from "@/types";

export const transactionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    myTransactions: builder.query<
      IResponse<ITransaction[]> & {
        meta: { limit: number; page: number; totalPage: number; total: number };
      },
      ITransactionQuery
    >({
      query: (params) => ({
        url: "/transaction/my-transactions",
        method: "GET",
        params: params,
      }),
      providesTags: ["TRANSACTION", "WALLET"],
    }),
    paymentPlans: builder.query<IResponse<PaymentPlan[]>, void>({
      query: () => ({ url: "/demo/payment-plans", method: "GET" }),
      providesTags: ["PAYMENT_PLAN"],
    }),
    createPaymentPlan: builder.mutation<IResponse<PaymentPlan>, NewPaymentPlan>({
      query: (data) => ({ url: "/demo/payment-plans", method: "POST", data }),
      invalidatesTags: ["PAYMENT_PLAN"],
    }),
    cancelPaymentPlan: builder.mutation<IResponse<PaymentPlan>, string>({
      query: (id) => ({ url: "/demo/payment-plans", method: "DELETE", data: { id } }),
      invalidatesTags: ["PAYMENT_PLAN"],
    }),
    saveTransferNote: builder.mutation<IResponse<ITransaction>, { id: string; note: string }>({
      query: (data) => ({ url: "/demo/transfer-note", method: "PATCH", data }),
      invalidatesTags: ["TRANSACTION"],
    }),
    saveRequestNote: builder.mutation<IResponse<PaymentPlan>, { id: string; note: string }>({
      query: (data) => ({ url: "/demo/request-note", method: "PATCH", data }),
      invalidatesTags: ["PAYMENT_PLAN"],
    }),
    sentMoney: builder.mutation<IResponse<ITransaction>, ISendMoneyBody>({
      query: (body) => ({
        url: "/transaction/transfer",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["TRANSACTION", "WALLET", "TRANSACTION_OVERVIEW", "PAYMENT_PLAN"],
    }),
    topUpDemoWallet: builder.mutation<IResponse<ITransaction>, { amount: number; pin: string; fundingBank?: DemoTopUpBank }>({
      query: (data) => ({ url: "/demo/deposit", method: "POST", data }),
      invalidatesTags: ["TRANSACTION", "WALLET", "TRANSACTION_OVERVIEW"],
    }),
    payDemoBill: builder.mutation<IResponse<ITransaction>, { service: string; amount: number; reference: string; pin: string; fastagAction?: "purchase" }>({
      query: (body) => ({ url: "/demo/pay-bill", method: "POST", data: body }),
      invalidatesTags: ["TRANSACTION", "WALLET", "TRANSACTION_OVERVIEW"],
    }),
    cashOutMoney: builder.mutation<IResponse<ITransaction>, ICashOutBody>({
      query: (body) => ({
        url: "/transaction/cash-out",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["TRANSACTION", "WALLET", "TRANSACTION_OVERVIEW"],
    }),
    cashInMoney: builder.mutation<IResponse<ITransaction>, ICashInBody>({
      query: (body) => ({
        url: "/transaction/cash-in",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["TRANSACTION", "WALLET", "TRANSACTION_OVERVIEW"],
    }),
    agentTransactions: builder.query<
      IResponse<AgentTransactionsOverview>,
      void
    >({
      query: (params) => ({
        url: "/transaction/agent-transaction-overview",
        method: "GET",
        params: params,
      }),
      providesTags: ["TRANSACTION_OVERVIEW"],
    }),
    adminTransactions: builder.query<IResponse<AdminTransactionOverview>, void>(
      {
        query: (params) => ({
          url: "/transaction/admin-transaction-overview",
          method: "GET",
          params: params,
        }),
        providesTags: ["TRANSACTION_OVERVIEW"],
      }
    ),
    allTransactionHistory: builder.query<
      IResponse<ITransaction[]> & {
        meta: { limit: number; page: number; totalPage: number; total: number };
      },
      ITransactionQuery
    >({
      query: (params) => ({
        url: "/transaction/all-transactions",
        method: "GET",
        params: params,
      }),
      providesTags: ["TRANSACTION"],
    }),
  }),
});

export const {
  useMyTransactionsQuery,
  useLazyMyTransactionsQuery,
  useSentMoneyMutation,
  useSaveTransferNoteMutation,
  useSaveRequestNoteMutation,
  usePaymentPlansQuery,
  useCreatePaymentPlanMutation,
  useCancelPaymentPlanMutation,
  useCashOutMoneyMutation,
  usePayDemoBillMutation,
  useTopUpDemoWalletMutation,
  useCashInMoneyMutation,
  useAgentTransactionsQuery,
  useAdminTransactionsQuery,
  useAllTransactionHistoryQuery,
} = transactionApi;
