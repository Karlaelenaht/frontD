import api from "./client";
import type { Transaction } from "./account";

export type UserRow = { curp: string; name?: string; balance: number };

export async function listUsers() {
  const { data } = await api.get("/admin/users");
  return data as UserRow[];
}

export async function totalBalance() {
  const { data } = await api.get("/admin/total-balance");
  return data as { total: number };
}

export async function userTransactions(curp: string) {
  const { data } = await api.get(`/admin/user/${curp}/transactions`);
  return data as Transaction[];
}

// Para gráficas: backend idealmente devuelve series agregadas
export async function txStats(params: { from: string; to: string; groupBy: "minute" | "hour" | "day" }) {
  const { data } = await api.get("/admin/transactions", { params });
  return data as {
    seriesCount: { bucket: string; value: number }[];
    seriesAmount: { bucket: string; value: number }[];
  };
}
