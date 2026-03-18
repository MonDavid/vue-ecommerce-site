import { defineStore } from "pinia";
import { api } from "@/lib/api";

export const useFavoriteStore = defineStore("favorite", {
  state: () => ({
    favorites: [] as any[],
    loading: false,
  }),

  getters: {
    favoriteProductIds: (state) =>
      state.favorites.map((item: any) => item.product_id ?? item.product?.id),
    isFavorited: (state) => {
      return (productId: number) =>
        state.favorites.some(
          (item: any) => item.product_id === productId || item.product?.id === productId
        );
    },
  },

  actions: {
    async fetchFavorites() {
      try {
        this.loading = true;
        const { data } = await api.get("/api/favorites");
        this.favorites = data.data ?? data;
        return data;
      } finally {
        this.loading = false;
      }
    },

    async toggleFavorite(product_id: number) {
      const { data } = await api.post("/api/favorites", { product_id });
      await this.fetchFavorites();
      return data;
    },

    async removeFavorite(productId: number) {
      const { data } = await api.delete(`/api/favorites/${productId}`);
      await this.fetchFavorites();
      return data;
    },
  },
});