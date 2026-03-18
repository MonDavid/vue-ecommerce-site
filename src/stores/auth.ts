import { defineStore } from "pinia";
import { api, csrf } from "@/lib/api";

type User = {
  id: number;
  name: string;
  email: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null as User | null,
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
  },

  actions: {
    async fetchUser() {
      try {
        this.loading = true;
        const { data } = await api.get("/api/user");
        this.user = data;
        return data;
      } finally {
        this.loading = false;
      }
    },

    async login(payload: LoginPayload) {
      await csrf();
      await api.post("/login", payload);
      await this.fetchUser();
    },

    async register(payload: RegisterPayload) {
      await csrf();
      await api.post("/register", payload);
      await this.fetchUser();
    },

    async logout() {
      await api.post("/logout");
      this.user = null;
    },
  },
});