import { defineStore } from "pinia";
import { api } from "@/lib/api";

type ProductFilters = {
  q?: string;
  category_id?: number | string;
  supplier_id?: number | string;
  min_price?: number | string;
  max_price?: number | string;
  featured?: number | boolean;
  in_stock?: number | boolean;
  sort?: string;
  page?: number;
  per_page?: number;
};

export const useProductStore = defineStore("product", {
  state: () => ({
    products: [] as any[],
    product: null as any,
    related: [] as any[],
    trending: [] as any[],
    bestSellers: [] as any[],
    pagination: null as any,
    loading: false,
  }),

  actions: {
    async fetchProducts(params: ProductFilters = {}) {
      try {
        this.loading = true;
        const { data } = await api.get("/api/products", { params });
        this.products = data.data ?? [];
        this.pagination = {
          current_page: data.current_page,
          last_page: data.last_page,
          per_page: data.per_page,
          total: data.total,
        };
        return data;
      } finally {
        this.loading = false;
      }
    },

    async fetchProduct(slug: string) {
      const { data } = await api.get(`/api/products/${slug}`);
      this.product = data;
      return data;
    },

    async fetchRelated(slug: string, limit = 8) {
      const { data } = await api.get(`/api/products/${slug}/related`, {
        params: { limit },
      });
      this.related = data.data ?? [];
      return data;
    },

    async fetchTrending(limit = 12) {
      const { data } = await api.get("/api/products/trending", {
        params: { limit },
      });
      this.trending = data.data ?? [];
      return data;
    },

    async fetchBestSellers(limit = 12) {
      const { data } = await api.get("/api/products/best-sellers", {
        params: { limit },
      });
      this.bestSellers = data.data ?? [];
      return data;
    },
  },
});