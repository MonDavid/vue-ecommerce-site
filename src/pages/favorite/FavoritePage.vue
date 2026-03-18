<script setup>
import { ref, computed, onMounted } from "vue"
import { RouterLink } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""

// State
const loading = ref(false)
const error = ref("")
const favorites = ref([]) // [{ id, product: { id, name, price, image } } ] or flat products
const query = ref("")

const count = computed(() => favorites.value.length)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return favorites.value
  return favorites.value.filter((x) => {
    const p = x.product ?? x
    return String(p.name || "").toLowerCase().includes(q)
  })
})

// Helpers
const money = (v) =>
  Number(v || 0).toLocaleString(undefined, { style: "currency", currency: "USD" })

const imgUrl = (img) => {
  if (!img) return "https://picsum.photos/seed/fav/600/600"
  // If your backend uses /storage + public path like before:
  const clean = String(img).replace("public", "")
  return `${API_URL}/storage${clean}`
}

// API (adjust to your Laravel routes)
async function fetchFavorites() {
  loading.value = true
  error.value = ""

  try {
    const res = await axios.get(`${API_URL}/api/favorites`, { withCredentials: true })
    favorites.value = res.data?.data ?? res.data ?? []
  } catch (e) {
    error.value = "Failed to load favorites."
    favorites.value = []
  } finally {
    loading.value = false
  }
}

async function removeFavorite(item) {
  // item can be {id, product:{...}} or product object itself
  const productId = item.product?.id ?? item.product_id ?? item.id

  // optimistic UI
  const prev = favorites.value
  favorites.value = favorites.value.filter((x) => {
    const p = x.product ?? x
    return (p.id ?? x.id) !== productId
  })

  try {
    // Example: DELETE /api/favorites/{productId}
    await axios.delete(`${API_URL}/api/favorites/${productId}`, { withCredentials: true })
  } catch (e) {
    // rollback on failure
    favorites.value = prev
  }
}

onMounted(fetchFavorites)
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">
      <!-- Header -->
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">Favorites</h1>
          <p class="mt-1 text-sm text-neutral-600">
            {{ count }} saved item<span v-if="count !== 1">s</span>
          </p>
        </div>

        <!-- Search -->
        <div class="w-full md:w-80">
          <input
            v-model="query"
            type="text"
            placeholder="Search favorites..."
            class="h-10 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                   focus:outline-none focus:ring-2 focus:ring-neutral-300"
          />
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="i in 8"
          :key="i"
          class="rounded-3xl border border-neutral-200 bg-neutral-50 animate-pulse overflow-hidden"
        >
          <div class="aspect-square w-full" />
          <div class="p-4 space-y-2">
            <div class="h-4 bg-neutral-200 rounded" />
            <div class="h-4 w-1/2 bg-neutral-200 rounded" />
          </div>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mt-8 rounded-3xl border border-neutral-200 bg-white p-6">
        <div class="text-sm font-semibold text-neutral-900">Couldn’t load favorites</div>
        <div class="mt-1 text-sm text-neutral-600">{{ error }}</div>
        <button
          class="mt-4 rounded-2xl border border-neutral-900 bg-neutral-900 px-4 py-2 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
          @click="fetchFavorites"
        >
          Retry
        </button>
      </div>

      <!-- Empty -->
      <div
        v-else-if="favorites.length === 0"
        class="mt-8 rounded-3xl border border-neutral-200 bg-white p-10 text-center"
      >
        <div class="text-base font-semibold text-neutral-900">No favorites yet</div>
        <div class="mt-1 text-sm text-neutral-600">
          Save items you like and find them here later.
        </div>
        <RouterLink
          to="/products"
          class="mt-5 inline-flex rounded-2xl border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
        >
          Browse products
        </RouterLink>
      </div>

      <!-- Content -->
      <div v-else class="mt-8">
        <!-- No results after search -->
        <div
          v-if="filtered.length === 0"
          class="rounded-3xl border border-neutral-200 bg-white p-10 text-center"
        >
          <div class="text-base font-semibold text-neutral-900">No results</div>
          <div class="mt-1 text-sm text-neutral-600">Try a different search keyword.</div>
        </div>

        <!-- Grid -->
        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="item in filtered"
            :key="(item.product?.id ?? item.id)"
            class="group rounded-3xl border border-neutral-200 bg-white overflow-hidden
                   hover:bg-neutral-50 transition"
          >
            <RouterLink :to="`/products/${item.product?.id ?? item.id}`" class="block">
              <div class="aspect-square bg-neutral-50 overflow-hidden">
                <img
                  :src="imgUrl(item.product?.image ?? item.image)"
                  :alt="item.product?.name ?? item.name"
                  class="h-full w-full object-cover group-hover:scale-[1.02] transition"
                  loading="lazy"
                />
              </div>

              <div class="p-4">
                <div class="text-sm font-semibold text-neutral-900 line-clamp-1">
                  {{ item.product?.name ?? item.name }}
                </div>

                <div class="mt-2 text-sm font-semibold text-neutral-900">
                  {{ money(item.product?.price ?? item.price) }}
                </div>
              </div>
            </RouterLink>

            <div class="px-4 pb-4">
              <button
                type="button"
                class="w-full h-10 rounded-2xl border border-neutral-200 bg-white text-sm text-neutral-900
                       hover:bg-neutral-100 active:bg-neutral-200 transition"
                @click="removeFavorite(item)"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>