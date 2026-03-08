import { api, csrf } from "@/lib/api";

export async function login(payload) {
  await csrf();
  const res = await api.post("/login", payload);
  console.log(res)
  return me();
}
