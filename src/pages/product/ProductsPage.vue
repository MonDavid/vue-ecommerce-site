<script setup>
import { ref, computed, watch, onMounted } from "vue"
import { useRoute, useRouter, RouterLink } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const products = ref([])
const total = ref(0)

const currentSort = computed(() => route.query.sort || "default")

const sortOptions = [
  { label: "Newest", value: "new" },
  { label: "Price: Low → High", value: "price_asc" },
  { label: "Price: High → Low", value: "price_desc" },
  { label: "Best Seller", value: "bestseller" },
]

function money(v) {
  return Number(v || 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  })
}

function updateSort(value) {
  router.push({
    query: { ...route.query, sort: value },
  })
}

async function fetchProducts() {
  loading.value = true

  try {
    const res = await axios.get(`${API_URL}/api/products`, {
      params: {
        sort: currentSort.value,
      },
    })

    products.value = res.data?.data ?? res.data ?? []
    total.value = res.data?.total ?? products.value.length
  } catch (e) {
    // fallback demo data
    products.value = Array.from({ length: 9 }).map((_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      price: 20 + i * 5,
      compare_at_price: i % 2 === 0 ? 40 : null,
      image: `https://picsum.photos/seed/prod${i}/600/600`,
    }))
    total.value = products.value.length
  } finally {
    loading.value = false
  }
}

watch(() => route.query.sort, fetchProducts)

onMounted(fetchProducts)
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">

      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold text-neutral-900">Products</h1>
          <p class="text-sm text-neutral-600">
            {{ total }} items
          </p>
        </div>

        <!-- Sort -->
        <div class="flex items-center gap-2">
          <span class="text-sm text-neutral-600">Sort:</span>

          <div class="flex gap-2 flex-wrap">
            <button v-for="opt in sortOptions" :key="opt.value" @click="updateSort(opt.value)"
              class="px-3 py-1.5 rounded-xl text-sm border transition" :class="currentSort === opt.value
                ? 'bg-neutral-900 text-white border-neutral-900'
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'">
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Grid -->
      <div v-if="loading" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 9" :key="i" class="rounded-3xl border border-neutral-200 bg-neutral-50 animate-pulse">
          <div class="aspect-square w-full"></div>
          <div class="p-4 space-y-2">
            <div class="h-4 bg-neutral-200 rounded"></div>
            <div class="h-4 w-1/2 bg-neutral-200 rounded"></div>
          </div>
        </div>
      </div>

      <div v-else class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <RouterLink v-for="p in products" :key="p.id" :to="`/products/${p.id}`" class="group rounded-3xl border border-neutral-200 bg-white overflow-hidden
                 hover:bg-neutral-50 transition">
          <div class="aspect-square bg-neutral-50 overflow-hidden">
            <img :src="p.image" :alt="p.name" class="h-full w-full object-cover group-hover:scale-[1.02] transition"
              loading="lazy" />
          </div>

          <div class="p-4">
            <div class="text-sm font-semibold text-neutral-900 line-clamp-1">
              {{ p.name }}
            </div>

            <div class="mt-2 flex items-center gap-2">
              <div class="text-sm font-semibold text-neutral-900">
                {{ money(p.price) }}
              </div>

              <div v-if="p.compare_at_price" class="text-xs text-neutral-500 line-through">
                {{ money(p.compare_at_price) }}
              </div>
            </div>
          </div>
        </RouterLink>
      </div>

    </div>
  </div>
  <router-view />
</template>