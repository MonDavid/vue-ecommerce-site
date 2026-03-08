import { defineStore } from 'pinia'
import { api } from '@/lib/api'

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    items: [],
    loading: false
  }),
  actions: {
    async getFavorite() {
      this.loading = true
      try {
        const res = await api.get('/api/favorites')
        const data = res?.data?.data ?? res?.data
        this.items = data?.items ?? data ?? []
      } finally {
        this.loading = false
      }
    }
  }
})
