import { api } from "@/lib/api";

export async function user() {
  return await api.get("/api/user");
}