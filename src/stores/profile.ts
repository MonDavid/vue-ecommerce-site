import { defineStore } from "pinia";
import { api } from "@/lib/api";

export const useProfileStore = defineStore("profile", {
  state: () => ({
    me: null as any,
    loading: false,
  }),

  actions: {
    async fetchMe() {
      try {
        this.loading = true;
        const { data } = await api.get("/api/me");
        this.me = data.user ?? data;
        return data;
      } finally {
        this.loading = false;
      }
    },

    async updateMe(payload: {
      name?: string;
      email?: string;
      password?: string;
    }) {
      const { data } = await api.patch("/api/me", payload);
      this.me = data.user ?? data;
      return data;
    },
  },
});