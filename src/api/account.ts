import api from "./client";

export type Transaction = {
  id: string;
  timestamp: string; // ISO
  type: string;
  amount: number;
  counterparty?: string;
};

export async function getBalance() {
  const { data } = await api.get("/account/balance");
  return data as { balance: number };
}

export async function deposit(amount: number) {
  const { data } = await api.post("/account/deposit", { amount });
  return data;
}

export async function withdraw(amount: number) {
  const { data } = await api.post("/account/withdraw", { amount });
  return data;
}

export async function transfer(toCurp: string, amount: number) {
  const { data } = await api.post("/account/transfer", { toCurp, amount });
  return data;
}

export async function getMyTransactions() {
  const { data } = await api.get("/account/transactions");
  return data as Transaction[];
}
