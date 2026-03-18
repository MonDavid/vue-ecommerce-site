import { defineStore } from "pinia";
import { api } from "@/lib/api";

export const useCartStore = defineStore("cart", {
  state: () => ({
    cart: null as any,
    loading: false,
    validation: null as any,
  }),

  getters: {
    items: (state) => state.cart?.items ?? [],
    totalItems: (state) =>
      (state.cart?.items ?? []).reduce((sum: number, item: any) => sum + item.quantity, 0),
    subtotal: (state) =>
      (state.cart?.items ?? []).reduce(
        (sum: number, item: any) => sum + Number(item.price) * Number(item.quantity),
        0
      ),
  },

  actions: {
    async fetchCart() {
      try {
        this.loading = true;
        const { data } = await api.get("/api/cart");
        this.cart = data;
        return data;
      } finally {
        this.loading = false;
      }
    },

    async addItem(product_id: number, quantity = 1) {
      const { data } = await api.post("/api/cart/items", { product_id, quantity });
      await this.fetchCart();
      return data;
    },

    async updateItem(cartItemId: number, quantity: number) {
      const { data } = await api.patch(`/api/cart/items/${cartItemId}`, { quantity });
      await this.fetchCart();
      return data;
    },

    async removeItem(cartItemId: number) {
      const { data } = await api.delete(`/api/cart/items/${cartItemId}`);
      await this.fetchCart();
      return data;
    },

    async clearCart() {
      const { data } = await api.delete("/api/cart/clear");
      await this.fetchCart();
      return data;
    },

    async validateCart() {
      const { data } = await api.post("/api/cart/validate");
      this.validation = data;
      return data;
    },
  },
});