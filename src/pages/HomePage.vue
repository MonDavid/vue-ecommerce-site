<!-- <template>
  <div>

    <div class="w-100 banner-height flex flex-row justify-center overflow-hidden">
      <section v-if="bannerStore.loading" class="banner-height w-full">
        <div class="space-y-4 p-4">
          <div class="banner-height animate-pulse bg-gray-300" />
        </div>
      </section>
      <img v-else-if="bannerStore.banner" :src="bannerStore.banner" alt="" class="w-100 banner-height object-cover" />
      <div v-else class="banner-height w-full flex items-center justify-center text-gray-500">No banner</div>
    </div>

    <div class="flex h-full w-full flex-auto flex-col overflow-hidden">
      <div class="mx-auto w-full md:w-10/12">
        <div v-if="productStore.loading" class="mt-10 grid grid-cols-2 gap-5 p-2 md:grid-cols-5 md:p-5">
          <div v-for="n in 20" :key="n" class="p-3 border rounded bg-white">
            <div class="animate-pulse bg-gray-300 h-32" />
            <div class="mt-3 animate-pulse bg-gray-300 h-4" />
            <div class="mt-2 animate-pulse bg-gray-300 h-4 w-1/2" />
          </div>
        </div>

        <div v-else-if="productStore.items.length === 0" class="mt-10 p-5">
          <h3 class="text-center text-lg border-b border-orange-600">No Product Found!</h3>
        </div>

        <div v-else class="mt-10 grid grid-cols-2 gap-5 p-2 md:grid-cols-5 md:p-5">
          <ProductCard v-for="p in productStore.items" :key="p.id" :product="p" />
        </div>
      </div>

      <Pagination :page="page" :total-pages="productStore.include.last_page || 1" @change="onPageChange" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useBannerStore } from '../stores/banner'
import { useProductStore } from '../stores/product'
import { useFavoriteStore } from '../stores/favorite'
import ProductCard from '../components/ProductCard.vue'
import Pagination from '../components/Pagination.vue'

const bannerStore = useBannerStore()
const productStore = useProductStore()
const favoriteStore = useFavoriteStore()

const page = ref(1)

onMounted(async () => {
  if (!bannerStore.banner) await bannerStore.fetchBanner()
  await favoriteStore.getFavorite()
  await productStore.getProducts(`/api/products/lists?page=${page.value}`)
})

async function onPageChange(newPage) {
  page.value = newPage
  await productStore.getProducts(`/api/products/lists?page=${page.value}`)
}
</script> -->


<script setup>
import { ref, onMounted, computed } from "vue"
import { RouterLink } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""

const loading = ref(false)
const products = ref([])     // New arrivals / featured
const saleProducts = ref([]) // On sale
const categories = ref([
  { label: "All", slug: "" },
  { label: "New", slug: "new" },
  { label: "Best", slug: "bestseller" },
  { label: "Sale", slug: "sale" },
  { label: "Shoes", slug: "shoes" },
  { label: "Clothes", slug: "clothes" },
])

const hero = {
  title: "Shop smarter. Live simpler.",
  subtitle:
    "Curated essentials, clean UI, fast checkout. Find what you need—without the noise.",
  ctaPrimary: { label: "Shop Now", to: "/products" },
  ctaSecondary: { label: "New Arrivals", to: "/products?sort=new" },
}

const features = [
  { title: "Fast Delivery", desc: "1–3 days in major cities" },
  { title: "Secure Payment", desc: "Multiple providers supported" },
  { title: "Easy Returns", desc: "7-day return policy" },
  { title: "Support", desc: "Mon–Sat, 9:00–18:00" },
]

function money(v) {
  const n = Number(v || 0)
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" })
}

// Fallback demo products (if API not ready)
const demoProducts = [
  { id: 1, name: "Minimal Sneakers", price: 49.99, compare_at_price: 69.99, image: "https://picsum.photos/seed/p1/640/640" },
  { id: 2, name: "Everyday Hoodie", price: 39.99, compare_at_price: null, image: "https://picsum.photos/seed/p2/640/640" },
  { id: 3, name: "Compact Backpack", price: 29.99, compare_at_price: 35.00, image: "https://picsum.photos/seed/p3/640/640" },
  { id: 4, name: "Wireless Earbuds", price: 59.99, compare_at_price: null, image: "https://picsum.photos/seed/p4/640/640" },
  { id: 5, name: "Smart Watch Band", price: 19.99, compare_at_price: 24.99, image: "https://picsum.photos/seed/p5/640/640" },
  { id: 6, name: "Everyday Bottle", price: 14.99, compare_at_price: null, image: "https://picsum.photos/seed/p6/640/640" },
]

const hasApi = computed(() => Boolean(API_URL))

async function fetchHome() {
  // Adjust endpoints to match your Laravel API
  // Example:
  // GET /api/products?sort=new&limit=8
  // GET /api/products?filter=sale&limit=6
  loading.value = true
  try {
    if (!hasApi.value) {
      products.value = demoProducts.slice(0, 6)
      saleProducts.value = demoProducts.filter(p => p.compare_at_price).slice(0, 4)
      return
    }

    const [newRes, saleRes] = await Promise.all([
      axios.get(`${API_URL}/api/products`, { params: { sort: "new", limit: 8 } }),
      axios.get(`${API_URL}/api/products`, { params: { filter: "sale", limit: 6 } }),
    ])

    products.value = newRes.data?.data ?? newRes.data ?? []
    saleProducts.value = saleRes.data?.data ?? saleRes.data ?? []
  } catch (e) {
    // fallback if API errors
    products.value = demoProducts.slice(0, 6)
    saleProducts.value = demoProducts.filter(p => p.compare_at_price).slice(0, 4)
  } finally {
    loading.value = false
  }
}

onMounted(fetchHome)
</script>

<template>
  <div class="bg-white">
    <!-- HERO -->
    <section class="border-b border-neutral-200">
      <div class="mx-auto max-w-6xl px-4 py-10 md:py-14 grid gap-8 md:grid-cols-12 items-center">
        <div class="md:col-span-7">
          <h1 class="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">
            {{ hero.title }}
          </h1>
          <p class="mt-3 text-neutral-600 max-w-xl">
            {{ hero.subtitle }}
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <RouterLink
              :to="hero.ctaPrimary.to"
              class="inline-flex items-center justify-center rounded-2xl px-5 py-2.5
                     border border-neutral-900 bg-neutral-900 text-white
                     hover:bg-neutral-800 active:bg-neutral-700 transition"
            >
              {{ hero.ctaPrimary.label }}
            </RouterLink>

            <RouterLink
              :to="hero.ctaSecondary.to"
              class="inline-flex items-center justify-center rounded-2xl px-5 py-2.5
                     border border-neutral-200 bg-white text-neutral-900
                     hover:bg-neutral-100 active:bg-neutral-200 transition"
            >
              {{ hero.ctaSecondary.label }}
            </RouterLink>
          </div>

          <!-- Category chips -->
          <div class="mt-7 flex flex-wrap gap-2">
            <RouterLink
              v-for="c in categories"
              :key="c.label"
              :to="c.slug ? `/products?category=${c.slug}` : '/products'"
              class="text-sm rounded-full px-3 py-1.5 border border-neutral-200
                     text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200 transition"
            >
              {{ c.label }}
            </RouterLink>
          </div>
        </div>

        <!-- Hero visual -->
        <div class="md:col-span-5">
          <div class="rounded-3xl border border-neutral-200 bg-neutral-50 overflow-hidden">
            <div class="aspect-4/3 w-full bg-[linear-gradient(135deg,#f5f5f5,#ffffff)] grid place-items-center">
              <div class="text-center px-6">
                <div class="text-xs font-semibold text-neutral-500">FEATURED</div>
                <div class="mt-2 text-xl font-semibold text-neutral-900">Flat UI 2.0</div>
                <div class="mt-1 text-sm text-neutral-600">Fast, clean, and ecommerce-ready.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TRUST ROW -->
    <section class="border-b border-neutral-200">
      <div class="mx-auto max-w-6xl px-4 py-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="f in features" :key="f.title" class="rounded-2xl border border-neutral-200 p-4 bg-white">
          <div class="text-sm font-semibold text-neutral-900">{{ f.title }}</div>
          <div class="mt-1 text-sm text-neutral-600">{{ f.desc }}</div>
        </div>
      </div>
    </section>

    <!-- NEW ARRIVALS -->
    <section class="mx-auto max-w-6xl px-4 py-10">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-neutral-900">New Arrivals</h2>
          <p class="text-sm text-neutral-600">Fresh picks added recently.</p>
        </div>
        <RouterLink
          to="/products?sort=new"
          class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4"
        >
          View all
        </RouterLink>
      </div>

      <div v-if="loading" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="rounded-3xl border border-neutral-200 bg-neutral-50 animate-pulse">
          <div class="aspect-square w-full" />
          <div class="p-4 space-y-2">
            <div class="h-4 bg-neutral-200 rounded" />
            <div class="h-4 w-1/2 bg-neutral-200 rounded" />
          </div>
        </div>
      </div>

      <div v-else class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <RouterLink
          v-for="p in products"
          :key="p.id"
          :to="`/product/${p.id}`"
          class="group rounded-3xl border border-neutral-200 bg-white overflow-hidden
                 hover:bg-neutral-50 transition"
        >
          <div class="aspect-square w-full bg-neutral-50 overflow-hidden">
            <img
              :src="p.image || 'https://picsum.photos/seed/default/640/640'"
              :alt="p.name"
              class="h-full w-full object-cover group-hover:scale-[1.02] transition"
              loading="lazy"
            />
          </div>

          <div class="p-4">
            <div class="text-sm font-semibold text-neutral-900 line-clamp-1">
              {{ p.name }}
            </div>

            <div class="mt-2 flex items-center gap-2">
              <div class="text-sm font-semibold text-neutral-900">{{ money(p.price) }}</div>
              <div v-if="p.compare_at_price" class="text-xs text-neutral-500 line-through">
                {{ money(p.compare_at_price) }}
              </div>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- SALE STRIP -->
    <section class="border-y border-neutral-200 bg-neutral-50">
      <div class="mx-auto max-w-6xl px-4 py-10">
        <div class="flex items-end justify-between gap-4">
          <div>
            <h2 class="text-xl font-semibold text-neutral-900">On Sale</h2>
            <p class="text-sm text-neutral-600">Discounts you don’t want to miss.</p>
          </div>
          <RouterLink
            to="/products?filter=sale"
            class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4"
          >
            View all
          </RouterLink>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="p in saleProducts"
            :key="p.id"
            :to="`/product/${p.id}`"
            class="rounded-3xl border border-neutral-200 bg-white overflow-hidden hover:bg-neutral-50 transition"
          >
            <div class="aspect-square bg-neutral-50 overflow-hidden">
              <img
                :src="p.image || 'https://picsum.photos/seed/sale/640/640'"
                :alt="p.name"
                class="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4">
              <div class="text-sm font-semibold text-neutral-900 line-clamp-1">{{ p.name }}</div>
              <div class="mt-2 flex items-center gap-2">
                <div class="text-sm font-semibold text-neutral-900">{{ money(p.price) }}</div>
                <div v-if="p.compare_at_price" class="text-xs text-neutral-500 line-through">
                  {{ money(p.compare_at_price) }}
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- NEWSLETTER -->
    <section class="mx-auto max-w-6xl px-4 py-12">
      <div class="rounded-3xl border border-neutral-200 bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div class="text-lg font-semibold text-neutral-900">Get updates</div>
          <div class="text-sm text-neutral-600">New products, deals, and more. No spam.</div>
        </div>

        <form class="flex w-full md:w-auto gap-2">
          <input
            type="email"
            placeholder="Email address"
            class="w-full md:w-72 rounded-2xl border border-neutral-200 px-4 py-2
                   focus:outline-none focus:ring-2 focus:ring-neutral-300"
          />
          <button
            type="button"
            class="rounded-2xl px-4 py-2 border border-neutral-900 bg-neutral-900 text-white
                   hover:bg-neutral-800 active:bg-neutral-700 transition"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  </div>
</template>