import { api } from "@/lib/api";

export async function register(payload) {
  await csrf();
  await api.post("/register", payload);
  return me();
}