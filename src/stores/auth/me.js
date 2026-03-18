import { api } from "@/lib/api";

export async function me() {
  const { data } = await api.get("/api/me");
  return data;
}