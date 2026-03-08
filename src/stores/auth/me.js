import { api } from "@/lib/api";

export async function me() {
  const { data } = await api.get("/api/me"); // if you created /api/me
  // OR Breeze default endpoint:
  // const { data } = await api.get("/api/user");
  return data;
}