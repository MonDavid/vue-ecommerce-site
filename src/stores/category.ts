import { defineStore } from "pinia";
import { api } from "@/lib/api";

export const useCategoryStore = defineStore("category", {
  state: () => ({
    categories: [] as any[],
    loading: false,
  }),

  actions: {
    async fetchCategories() {
      try {
        this.loading = true;
        const { data } = await api.get("/api/categories");
        this.categories = data.data ?? [];
        return data;
      } finally {
        this.loading = false;
      }
    },
  },
});