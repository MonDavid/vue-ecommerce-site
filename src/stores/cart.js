import { defineStore } from 'pinia'
import { api } from '@/lib/api'

export const useCartStore = defineStore('cart', {
  state: () => ({
    currentCart: 0,
    items: [],
    includes: {},
    loading: false
  }),
  actions: {
    async getCurrentCart() {
      this.loading = true
      try {
        await csrf();
        const { data } = await api.get('/api/cart')
        this.currentCart = data?.current_cart ?? 0
        this.items = data?.items ?? []
        this.includes = data?.includes ?? {}
      } finally {
        this.loading = false
      }
    },
    async addToCart(params) {
      await csrf();
      const res = await api.post('/api/cart/add-to-cart', params)
      const data = res?.data?.data ?? res?.data
      if (data?.items) this.items = data.items
    }
  }
})
