import api from "./client";

export type LoginResponse = { token: string; role?: "user" | "admin" };

export async function login(curp: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post("/auth/login", { curp, password });
  return data;
}

export async function registerUser(payload: {
  curp: string;
  name: string;
  password: string;
}) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}
