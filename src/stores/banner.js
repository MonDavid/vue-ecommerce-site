import { api } from '@/lib/api'
import { defineStore } from 'pinia'

export const useBannerStore = defineStore('banner', {
  state: () => ({
    banner: null,
    loading: false
  }),
  actions: {
    async fetchBanner() {
      if (this.loading) return
      this.loading = true
      try {
        const { data } = await api.get('/api/banners/active')
        this.banner = data?.data?.[0]?.image_url || res?.data?.banner || null
      } finally {
        this.loading = false
      }
    }
  }
})