import { defineStore } from "pinia";
import { api } from "@/lib/api";

type PaymentMethod = "cash" | "stripe";

export const useOrderStore = defineStore("order", {
  state: () => ({
    orders: [] as any[],
    order: null as any,
    pagination: null as any,
    loading: false,
  }),

  actions: {
    async fetchOrders(page = 1) {
      try {
        this.loading = true;
        const { data } = await api.get("/api/orders", { params: { page } });
        this.orders = data.data ?? [];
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

    async fetchOrder(orderId: number) {
      const { data } = await api.get(`/api/orders/${orderId}`);
      this.order = data;
      return data;
    },

    async createOrder(payload: {
      payment_method: PaymentMethod;
      items: { product_id: number; quantity: number }[];
      shipping?: number;
      tax?: number;
    }) {
      const { data } = await api.post("/api/orders", payload);
      return data;
    },

    async createOrderFromCart(payload: {
      payment_method: PaymentMethod;
      shipping?: number;
      tax?: number;
    }) {
      const { data } = await api.post("/api/orders/from-cart", payload);
      return data;
    },

    async cancelOrder(orderId: number) {
      const { data } = await api.post(`/api/orders/${orderId}/cancel`);
      await this.fetchOrder(orderId);
      return data;
    },

    async checkoutSuccess(session_id: string) {
      const { data } = await api.get("/api/stripe/checkout-success", {
        params: { session_id },
      });
      return data;
    },
  },
});