import { demoActivityContact, demoWalletContacts, primaryDemoContact } from "@/constants/demoContacts";
import { demoTopUpBanks } from "@/constants/demoTopUpBanks";
import type { PaymentPlan } from "../types/payment-plan";
import { fastagPurchaseAmount, isPaymentService, normalizeFastagRegistration, paymentServices } from "../constants/paymentServices";
import type { AxiosRequestConfig } from "axios";
type Role = "USER" | "AGENT" | "ADMIN";
type Account = {
  _id: string; wallet: string; name: string; email: string; role: Role;
  phone: string; address: string; isActive: string; isVerified: boolean;
  agent: { status: string }; createdAt: string; balance: number; pin: string; digest: string; picture?: string;
};
type RecordRow = ReturnType<typeof transaction>;
const settings = { cashInFeeRate: 0, cashOutFeeRate: 0, commissionRate: 0, dailyLimit: 25000, monthlyLimit: 100000, sendMoneyFee: 0 };
type DemoState = { accounts: Account[]; transactions: RecordRow[]; plans?: PaymentPlan[]; settings: typeof settings; sampleVersion?: number; identityVersion?: number };
const key = "reference-wallet-demo-v1";
const sessionKey = key + "-session";
const stamp = () => new Date().toISOString();
const id = () => crypto.randomUUID().replaceAll("-", "").slice(0, 24);
const demoPassword = "DemoWallet123!";
const digest = async (email: string, password: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email + ":" + password)))).join(".");
function account(email: string, name: string, role: Role, number: string, balance: number): Account {
  return { _id: number.padStart(24, "0"), wallet: ("1" + number).padStart(24, "0"), name, email, role,
    phone: number, address: "", isActive: "ACTIVE", isVerified: true, agent: { status: role === "AGENT" ? "APPROVED" : "NONE" },
    createdAt: stamp(), balance, pin: "1234", digest: "" };
}
const walletOwner = "Shlok Parekh";
const seeds = [
  account("user@example.test", walletOwner, "USER", "01700000001", 25000),
  account("agent@example.test", "Demo Agent", "AGENT", "01700000002", 50000),
  account("admin@example.test", "Demo Admin", "ADMIN", "01700000003", 0),
  account("super@example.test", "Demo Super Admin", "ADMIN", "01700000005", 0),
  { ...account(primaryDemoContact.email, primaryDemoContact.name, "USER", primaryDemoContact.phone, 10000), picture: primaryDemoContact.picture },
];
const sampleVersion = 1;
const identityVersion = 2;
const sampleContacts = demoWalletContacts.slice(1);

const samplePeople = new Map(
  [...demoWalletContacts, demoActivityContact].map(person => [person.phone.padStart(24, "0"), person]),
);
const legacyActivityPeople = {
  "Aileen Fullbright": sampleContacts[4],
  "Hunnah Burress": sampleContacts[5],
  "Darron Kulikawski": sampleContacts[6],
  "Airbun kyada": demoActivityContact,
};

function historicalContact(id: string, name: string, sampleHistory: boolean) {
  return samplePeople.get(id) ?? (sampleHistory && Object.hasOwn(legacyActivityPeople, name)
    ? legacyActivityPeople[name as keyof typeof legacyActivityPeople] : undefined);
}

function load(): DemoState {
  const saved = localStorage.getItem(key);
  if (!saved) return createDemoState();
  const state: DemoState = JSON.parse(saved);
  const needsMigration = state.sampleVersion !== sampleVersion || state.identityVersion !== identityVersion;
  if (state.sampleVersion !== sampleVersion) {
    // Older browser profiles may contain only the tester's own cash-ins.
    const examples = createDemoState();
    for (const contact of examples.accounts.slice(seeds.length)) {
      if (!state.accounts.some(user => user._id === contact._id || user.email === contact.email)) state.accounts.push(contact);
    }
    const recent = Date.now() - 5 * 86400000;
    if (!state.transactions.some(row => row.reference === "Sample wallet activity" && Date.parse(row.createdAt) >= recent)) {
      state.transactions.push(...examples.transactions);
    }
    if (!state.plans?.length) state.plans = examples.plans;
    state.sampleVersion = sampleVersion;
  }
  if (state.identityVersion !== identityVersion) {
    const owner = state.accounts.find(user => user.email === "user@example.test");
    const ownerWasPlaceholder = owner?.name === "Demo User";
    if (owner && ownerWasPlaceholder) owner.name = walletOwner;
    for (const user of state.accounts) {
      const contact = samplePeople.get(user._id);
      if (contact) { user.name = contact.name; user.picture = contact.picture; }
    }
    for (const row of state.transactions) {
      for (const party of [row.sender, row.receiver]) {
        const contact = historicalContact(party._id, party.name, party.email === "sample-contact@example.test");
        if (contact) { party.name = contact.name; party.picture = contact.picture; }
        if (ownerWasPlaceholder && party._id === owner?._id && party.name === "Demo User") party.name = walletOwner;
      }
      if (row.sender.email === "funds@example.test" && row.sender.name === "Demo cash-in") row.sender.name = "Wallet top-up";
      if (row.reference?.startsWith("Demo funding source: ")) row.reference = row.reference.replace("Demo funding source: ", "Card funding: ");
    }
    for (const plan of state.plans ?? []) {
      for (const party of [plan.payer, plan.payee]) {
        const contact = historicalContact(party.id, party.name, plan.note === "Sample wallet activity");
        if (contact) { party.name = contact.name; party.picture = contact.picture; }
        if (ownerWasPlaceholder && party.id === owner?._id && party.name === "Demo User") party.name = walletOwner;
      }
    }
    state.identityVersion = identityVersion;
  }
  if (needsMigration) localStorage.setItem(key, JSON.stringify(state));
  return state;
}
export function startDemoSession() {
  const state = load();
  const { accounts } = state;
  const user = accounts.find(account => account.email === "user@example.test" && account.role === "USER" && account.isActive === "ACTIVE")
    ?? accounts.find(account => account.email === "recipient@example.test" && account.role === "USER" && account.isActive === "ACTIVE");
  if (!user) throw new Error("No active sample wallet is available.");
  if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(state));
  sessionStorage.setItem(sessionKey, user._id);
}

function publicUser(user: Account) {
  return { _id: user._id, wallet: user.wallet, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address, picture: user.picture,
    isActive: user.isActive, isVerified: user.isVerified, agent: user.agent, createdAt: user.createdAt, updatedAt: user.createdAt, auths: [] };
}
function walletRef(user: Account) { return { _id: user.wallet, walletNumber: user.phone }; }
function transaction(type: string, sender: Account, receiver: Account, amount: number, reference: string, agent?: Account) {
  const ref = id();
  return { _id: ref, transactionId: "DEMO-" + ref.slice(0, 10).toUpperCase(), type, sender: publicUser(sender), receiver: publicUser(receiver),
    senderWallet: walletRef(sender), receiverWallet: walletRef(receiver), agent: agent && publicUser(agent), agentWallet: agent?.wallet,
    amount, fee: 0, commission: 0, status: "COMPLETED", reference, note: undefined as string | undefined, senderBalanceBefore: sender.balance, receiverBalanceBefore: receiver.balance,
    senderBalanceAfter: sender.balance - amount, receiverBalanceAfter: receiver.balance + amount, createdAt: stamp(), updatedAt: stamp() };
}

function createDemoState(): DemoState {
  const accounts = structuredClone(seeds);
  sampleContacts.forEach(contact => {
    accounts.push({ ...account(contact.email, contact.name, "USER", contact.phone, 5000), picture: contact.picture });
  });
  const user = accounts[0];
  const contact = accounts[4];
  const examples = [
    { name: "Annual Membership", amount: 325, income: false, merchant: true, daysAgo: 75 },
    { name: "Daybreak Cafe", amount: 165, income: false, merchant: true, daysAgo: 14 },
    { name: "Monthly Premium", amount: 64, income: false, merchant: true },
    { name: "Zara", amount: 24, income: false, merchant: true },
    { name: sampleContacts[4].name, amount: 80, income: false, merchant: false },
    { name: sampleContacts[5].name, amount: 60, income: true, merchant: false },
    { name: "Netflix Subscription", amount: 32, income: false, merchant: true },
    { name: sampleContacts[6].name, amount: 250, income: true, merchant: false },
    { name: demoActivityContact.name, amount: 1225, income: true, merchant: false },
    { name: "McDonald's Orders", amount: 25, income: false, merchant: true },
  ];
  const net = examples.reduce((total, row) => total + (row.income ? row.amount : -row.amount), 0);
  const historyWallet = { ...user, balance: user.balance - net };
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const transactions = examples.map((row, index) => {
    const other = accounts.find(person => person.name === row.name) ?? account(row.merchant ? "bills@example.test" : "sample-contact@example.test", row.name, "USER", String(190 + index), row.income ? row.amount : 0);
    if (row.name === demoActivityContact.name) other.picture = demoActivityContact.picture;
    const tx = transaction("TRANSFER", row.income ? other : historyWallet, row.income ? historyWallet : other, row.amount, "Sample wallet activity");
    historyWallet.balance += row.income ? row.amount : -row.amount;
    const age = row.daysAgo ? row.daysAgo * 24 * hour : (examples.length - index) * 14 * hour;
    const date = new Date(now - age).toISOString();
    return { ...tx, createdAt: date, updatedAt: date };
  }).reverse();
  const party = (value: Account) => ({ id: value._id, name: value.name, wallet: value.wallet, picture: value.picture });
  const createdAt = new Date(now - 2 * hour).toISOString();
  const plans: PaymentPlan[] = [
    { id: id(), kind: "scheduled", payer: party(user), payee: party(contact), createdBy: user._id, amount: 125,
      date: new Date(now + 48 * hour).toISOString(), createdAt, note: "Sample scheduled transfer", status: "pending" },
    { id: id(), kind: "requested", payer: party(contact), payee: party(user), createdBy: user._id, amount: 179,
      createdAt, note: "Sample payment request", status: "pending" },
  ];
  transactions.forEach((tx, index) => {
    const payer = { id: tx.sender._id, name: tx.sender.name, wallet: tx.sender.wallet, picture: tx.sender.picture };
    const payee = { id: tx.receiver._id, name: tx.receiver.name, wallet: tx.receiver.wallet, picture: tx.receiver.picture };
    const kind = index % 2 ? "requested" : "scheduled";
    plans.push({ id: id(), kind, payer, payee, createdBy: kind === "requested" ? payee.id : payer.id,
      amount: tx.amount, date: kind === "scheduled" ? tx.createdAt : undefined,
      createdAt: tx.createdAt, note: "Sample wallet activity", status: "completed" });
  });
  return { accounts, transactions, plans, settings: { ...settings }, sampleVersion, identityVersion };
}
const ok = (data: unknown, message = "Success", meta?: object) => ({ data: { success: true, statusCode: 200, message, data, meta } });
const fail = (message: string, status = 400) => ({ error: { status, data: { success: false, message } } });
function paginate<T>(rows: T[], params: NonNullable<AxiosRequestConfig["params"]>) {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
  return ok(rows.slice((page - 1) * limit, page * limit), "Success", { page, limit, total: rows.length, totalPage: Math.max(1, Math.ceil(rows.length / limit)) });
}
export async function demoQuery({ url, method, data: body = {}, params = {} }: AxiosRequestConfig) {
  const state = load();
  const commit = () => localStorage.setItem(key, JSON.stringify(state));
  const session = state.accounts.find(user => user._id === sessionStorage.getItem(sessionKey));
  const email = String(body.email || "").trim().toLowerCase();
  if (url === "/auth/login") {
    const user = state.accounts.find(account => account.email === email);
    if (!user || (user.digest ? user.digest !== await digest(email, String(body.password)) : body.password !== demoPassword)) return fail("Invalid demo email or password.", 401);
    if (user.isActive === "BLOCKED") return fail("This demo account is blocked.", 403);
    if (!user.isVerified) return fail("User is not verified", 403);
    sessionStorage.setItem(sessionKey, user._id);
    const response = publicUser(user);
    return ok({ ...response, user: response }, "Logged in");
  }
  if (url === "/auth/logout") { sessionStorage.removeItem(sessionKey); return ok(null); }
  if (url === "/user/register") {
    if (!email || !body.password || state.accounts.some(user => user.email === email)) return fail("Choose a new demo email and password.");
    const number = String(1800000000 + state.accounts.length).padStart(11, "0");
    const user = account(email, String(body.name), "USER", number, 0);
    user.digest = await digest(email, String(body.password));
    if (body.role === "AGENT") user.agent.status = "PENDING";
    state.accounts.push(user); commit(); return ok(publicUser(user), "Demo account created");
  }
  if (url === "/otp/send") return ok(null, "Demo verification code: 123456");
  if (url === "/otp/verify") return body.otp === "123456" ? ok(null) : fail("Use demo code 123456.");
  if (!session) return fail("Sign in to a demo account.", 401);
  const sessionProfile = () => {
    const user = publicUser(session);
    if (user.email === "user@example.test" && import.meta.env.VITE_LOCAL_WALLET_PHOTO) {
      user.picture = import.meta.env.VITE_LOCAL_WALLET_PHOTO;
    }
    return user;
  };
  if (url === "/user/me") return ok(sessionProfile());
  if (session.isActive === "BLOCKED") return fail("This demo account is blocked.", 403);
  const admin = session.role === "ADMIN";
  const findWallet = (value: string) => state.accounts.find(user => user.wallet === value || user.phone === value);
  const plans = state.plans ?? (state.plans = []);
  if (url === "/demo/transfer-note" || url === "/demo/request-note") {
    if (method !== "PATCH" || session.role !== "USER") return fail("An active personal wallet is required.", 403);
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (!note || note.length > 80) return fail("Enter a note of up to 80 characters.");
    if (url === "/demo/request-note") {
      const request = plans.find(plan => plan.id === body.id && plan.kind === "requested" && plan.createdBy === session._id && plan.status !== "cancelled");
      if (!request) return fail("This request is unavailable.", 404);
      request.note = note;
      commit();
      return ok(request);
    }
    const payment = state.transactions.find(tx => tx._id === body.id && tx.type === "TRANSFER" && tx.status === "COMPLETED" &&
      tx.sender._id === session._id && tx.receiver.email !== "bills@example.test");
    if (!payment) return fail("This transfer is unavailable.", 404);
    payment.note = note;
    commit();
    return ok(payment);
  }
  if (url === "/demo/payment-plans") {
    if (session.role !== "USER" || session.isActive !== "ACTIVE") return fail("An active personal wallet is required.", 403);
    if (!method || method === "GET") return ok(plans.filter(plan => plan.payer.id === session._id || plan.payee.id === session._id));
    if (method === "DELETE") {
      const plan = plans.find(item => item.id === body.id && item.createdBy === session._id && item.status === "pending");
      if (!plan) return fail("Only the creator can cancel a pending payment plan.");
      plan.status = "cancelled";
      commit();
      return ok(plan);
    }
    if (method !== "POST" || !["scheduled", "requested"].includes(body.kind)) return fail("Choose a valid payment plan.");
    const contact = typeof body.contact === "string" ? findWallet(body.contact) : undefined;
    const amount = Number(body.amount);
    const note = typeof body.note === "string" ? body.note.trim() : "";
    const date = body.kind === "scheduled" && typeof body.date === "string" ? body.date : undefined;
    if (!contact || contact._id === session._id || contact.role !== "USER" || contact.isActive !== "ACTIVE") return fail("Choose another active personal wallet.");
    if (!Number.isFinite(amount) || amount <= 0 || amount > state.settings.dailyLimit || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.00001) return fail("Enter an amount within the wallet limit.");
    if (body.kind === "scheduled" && (!date || !Number.isFinite(Date.parse(date)) || Date.parse(date) <= Date.now())) return fail("Choose a future date and time.");
    if (note.length > 80) return fail("Keep the note under 80 characters.");
    const party = (user: Account) => ({ id: user._id, name: user.name, wallet: user.wallet, picture: user.picture });
    const plan: PaymentPlan = {
      id: id(), kind: body.kind, payer: party(body.kind === "scheduled" ? session : contact),
      payee: party(body.kind === "scheduled" ? contact : session), createdBy: session._id, amount, date, createdAt: stamp(), note, status: "pending",
    };
    plans.unshift(plan);
    commit();
    return ok(plan);
  }
  const own = state.transactions.filter(tx => [tx.sender._id, tx.receiver._id, tx.agent?._id].includes(session._id));
  if (url === "/wallet/my-wallet") {
    const total = (rows: RecordRow[]) => rows.reduce((sum, tx) => sum + tx.amount, 0);
    const sent = own.filter(tx => tx.sender._id === session._id), received = own.filter(tx => tx.receiver._id === session._id);
    return ok({ ...walletRef(session), user: session._id, currency: "INR", status: session.isActive, balance: session.balance, dailyLimit: state.settings.dailyLimit, monthlyLimit: state.settings.monthlyLimit,
      totalDeposited: total(received.filter(tx => tx.type === "DEPOSIT")), totalWithdrawn: total(sent.filter(tx => tx.type === "CASH_OUT")),
      totalSent: total(sent.filter(tx => tx.type === "TRANSFER")), totalReceived: total(received.filter(tx => tx.type === "TRANSFER")),
      pinAttempts: 0, pinLockedUntil: null, createdAt: session.createdAt, updatedAt: session.createdAt });
  }
  if (url === "/wallet/fees-commission-limits") return ok(state.settings);
  if (url === "/wallet/adjust-fees-commission-limits") {
    if (!admin) return fail("Admin demo access required.", 403);
    for (const field of Object.keys(settings) as (keyof typeof settings)[]) {
      if (Number.isFinite(Number(body[field])) && Number(body[field]) >= 0) state.settings[field] = Number(body[field]);
    }
    commit(); return ok(state.settings);
  }
  if (url === "/user/update-profile") {
    for (const field of ["name", "phone", "address"] as const) if (typeof body[field] === "string") session[field] = body[field].trim();
    commit(); return ok(publicUser(session));
  }
  if (url === "/auth/reset-password") {
    const previous = session.digest ? session.digest === await digest(session.email, String(body.oldPassword)) : body.oldPassword === demoPassword;
    if (!previous || !body.newPassword) return fail("Enter the current demo password and a new password.");
    session.digest = await digest(session.email, String(body.newPassword)); commit(); return ok(null);
  }
  if (url?.endsWith("/change-pin")) {
    if (body.oldPin !== session.pin || !/^\d{4}$/.test(String(body.newPin))) return fail("Check your current PIN and enter a four-digit new PIN.");
    session.pin = body.newPin; commit(); return ok(null);
  }
  if (url === "/user/apply-for-agent") {
    if (session.role !== "USER") return fail("Only demo users can apply.");
    session.agent.status = "PENDING"; commit(); return ok(publicUser(session));
  }
  if (url === "/user/all-users") {
    const term = String(params.searchTerm || "").toLowerCase();
    const rows = state.accounts.filter(user => (!params.role || params.role === user.role) && (!params.isActive || params.isActive === user.isActive) &&
      [user.name, user.email, user.phone, user.wallet].some(value => value.toLowerCase().includes(term)));
    return paginate(rows.map(user => user._id === session._id ? sessionProfile() : publicUser(user)), params);
  }
  if (url?.startsWith("/user/block-unblock/") || url?.startsWith("/user/manage-agent/")) {
    if (!admin) return fail("Admin demo access required.", 403);
    const target = state.accounts.find(user => user._id === url.split("/").at(-1));
    if (!target || target.role === "ADMIN") return fail("Choose a demo user or agent.");
    if (url.includes("block-unblock")) target.isActive = body.isActive === "BLOCKED" ? "BLOCKED" : "ACTIVE";
    else {
      const action = String(body.status || body.agentStatus || body.action || (target.role === "AGENT" ? "SUSPENDED" : "APPROVED")).toUpperCase();
      target.agent.status = action.startsWith("APPROV") ? "APPROVED" : "SUSPENDED";
      target.role = target.agent.status === "APPROVED" ? "AGENT" : "USER";
    }
    commit(); return ok(publicUser(target));
  }
  if (url === "/transaction/my-transactions" || url === "/transaction/all-transactions") {
    if (url.endsWith("all-transactions") && !admin) return fail("Admin demo access required.", 403);
    const source = url.endsWith("all-transactions") ? state.transactions : own;
    const direction = params.sort === "createdAt" ? 1 : -1;
    const ordered = [...source].sort((a, b) => direction * a.createdAt.localeCompare(b.createdAt));
    const term = String(params.searchTerm || "").toLowerCase();
    return paginate(ordered.filter(tx => (!params.type || tx.type === params.type) && (!params.status || tx.status === params.status) &&
      (!params.startDate || tx.createdAt >= params.startDate) && (!params.endDate || tx.createdAt.slice(0, 10) <= String(params.endDate).slice(0, 10)) &&
      [tx.transactionId, tx.reference, tx.note ?? "", tx.sender.name, tx.receiver.name].some(value => value.toLowerCase().includes(term))), params);
  }
  if (url === "/transaction/agent-transaction-overview") {
    if (session.role !== "AGENT") return fail("Agent demo access required.", 403);
    const summarize = (type: string) => { const rows = own.filter(tx => tx.type === type); return { totalCount: rows.length, totalAmount: rows.reduce((sum, tx) => sum + tx.amount, 0) }; };
    return ok({ cashIn: summarize("CASH_IN"), cashOut: summarize("CASH_OUT"), totalCommission: 0, commissionRate: state.settings.commissionRate });
  }
  if (url === "/transaction/admin-transaction-overview") {
    if (!admin) return fail("Admin demo access required.", 403);
    const count = (role: Role) => state.accounts.filter(user => user.role === role).length;
    return ok({ totalUsers: count("USER"), totalAgents: count("AGENT"), totalAdmins: count("ADMIN"), totalSuperAdmins: 0,
      totalTransactionCount: state.transactions.length, totalTransactionVolume: state.transactions.reduce((sum, tx) => sum + tx.amount, 0) });
  }
  if (url === "/transaction/transfer" || url === "/transaction/cash-in" || url === "/transaction/cash-out" || url === "/demo/deposit" || url === "/demo/pay-bill") {
    if (method?.toUpperCase() !== "POST" || session.role === "ADMIN") return fail("Use a demo user or agent.", 403);
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > state.settings.dailyLimit || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.00001) return fail("Enter an amount within the wallet limit.");
    if (body.pin !== session.pin) return fail("Incorrect wallet PIN.");
    const serviceId: unknown = body.service;
    const service = typeof serviceId === "string" && isPaymentService(serviceId) ? paymentServices[serviceId] : null;
    const payingBill = url === "/demo/pay-bill";
    if (payingBill && (!service || typeof body.reference !== "string" || body.reference.trim().length < 3 || body.reference.trim().length > 40)) return fail("Enter a valid service and reference.");
    const fastagPurchase = payingBill && serviceId === "fastag" && body.fastagAction === "purchase";
    if (payingBill && body.fastagAction !== undefined && !fastagPurchase) return fail("Choose a valid payment service.");
    if (fastagPurchase && (!normalizeFastagRegistration(body.reference) || amount !== fastagPurchaseAmount)) {
      return fail("Check the vehicle registration and FASTag purchase amount.");
    }
    const type = payingBill || url.endsWith("transfer") ? "TRANSFER" : url.endsWith("cash-in") ? "CASH_IN" : url.endsWith("cash-out") ? "CASH_OUT" : "DEPOSIT";
    const agent = type === "CASH_IN" || type === "CASH_OUT" ? findWallet(body.agentWalletId) : undefined;
    const customer = agent && findWallet(body.customerWalletId);
    const sender = type === "DEPOSIT" ? account("funds@example.test", "Wallet top-up", "USER", "00000000000", amount)
      : type === "TRANSFER" ? session : type === "CASH_IN" ? agent : customer;
    const option = service?.options.find(item => item.reference === String(body.reference).trim());
    const receiver = payingBill && service ? account("bills@example.test", fastagPurchase ? "New FASTag" : option?.name ?? service.label, "USER", "00000000001", 0) : type === "DEPOSIT" ? session : type === "TRANSFER" ? findWallet(body.receiverWalletId) : type === "CASH_IN" ? customer : agent;
    if (!sender || !receiver || sender._id === receiver._id || receiver.isActive !== "ACTIVE" || sender.isActive !== "ACTIVE") return fail("Choose a valid, active demo wallet.");
    if ((type === "TRANSFER" && session.role !== "USER") || (type === "CASH_IN" && (agent?._id !== session._id || agent.role !== "AGENT")) ||
      (type === "CASH_OUT" && (agent?.role !== "AGENT" || ![sender._id, agent._id].includes(session._id)))) return fail("This demo role cannot perform that transaction.", 403);
    if (amount > sender.balance) return fail("Insufficient demo balance.");
    const plan = body.planId === undefined ? undefined : plans.find(item => item.id === body.planId);
    if (body.planId !== undefined && (url !== "/transaction/transfer" || !plan || plan.status !== "pending"
      || plan.payer.id !== session._id || plan.payee.id !== receiver._id || plan.amount !== amount
      || (plan.date && Date.parse(plan.date) > Date.now()))) return fail("This payment plan is unavailable or its details have changed.");
    if (plan) plan.status = "completed";
    const bank = type === "DEPOSIT" ? demoTopUpBanks.find(option => option.id === body.fundingBank) : undefined;
    const reference = bank ? "Card funding: " + bank.name
      : fastagPurchase ? normalizeFastagRegistration(body.reference) : plan?.note || String(body.reference || "");
    const tx = transaction(type, sender, receiver, amount, reference, agent);
    sender.balance = Math.round(tx.senderBalanceAfter * 100) / 100; receiver.balance = Math.round(tx.receiverBalanceAfter * 100) / 100;
    state.transactions.unshift(tx); commit(); return ok(tx, "Demo transaction completed");
  }
  if (url?.startsWith("/email/")) return ok(null, "Demo message recorded");
  return fail("This demo action is unavailable.", 404);
}
