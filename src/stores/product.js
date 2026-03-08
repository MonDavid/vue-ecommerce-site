import { defineStore } from 'pinia'
import { api } from '@/lib/api'

export const useProductStore = defineStore('product', {
  state: () => ({
    items: [],
    include: { per_page: 20, last_page: 1 },
    loading: false
  }),
  actions: {
    async getProducts(url) {
      this.loading = true
      try {
        const res = await api.get(url)
        const data = res?.data?.data ?? res?.data
        this.items = data?.data ?? data?.items ?? data ?? []
        this.include = data?.includes ?? data?.meta ?? this.include
      } finally {
        this.loading = false
      }
    }
  }
})

// getProducts({ q: "iphone", category_id: 3, in_stock: 1, sort: "price_desc", per_page: 24 });
export async function getProducts(params) {
  const { data } = await api.get("/api/products", { params });
  return data; // paginator object
}

export async function getProduct(slug) {
  const { data } = await api.get(`/api/products/${slug}`);
  return data;
}

export async function getRelated(slug, limit = 8) {
  const { data } = await api.get(`/api/products/${slug}/related`, { params: { limit } });
  return data;
}

export async function addToCart(product_id, quantity = 1) {
  const { data } = await api.post("/api/cart/items", { product_id, quantity });
  return data;
}

export async function validateCart() {
  const { data } = await api.post("/api/cart/validate");
  return data;
}

export async function checkoutFromCart(payment_method) {
  const { data } = await api.post("/api/orders/from-cart", { payment_method });
  return data; // cash => order, stripe => checkout_url
}