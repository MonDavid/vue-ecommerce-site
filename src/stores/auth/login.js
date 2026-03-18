import { api, csrf } from "@/lib/api";
import { me } from "./me";

export async function login(payload) {
  await csrf();
  const res = await api.post("/login", payload);
  console.log(res)
  return me();
}
