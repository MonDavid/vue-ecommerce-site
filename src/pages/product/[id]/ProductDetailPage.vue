<script setup>
import { ref, computed, onMounted } from "vue"
import { useRoute, useRouter, RouterLink } from "vue-router"
import axios from "axios"

// ---- Config
const API_URL = import.meta.env.VITE_API_URL || ""

// ---- Router
const route = useRoute()
const router = useRouter()

// ---- State
const loading = ref(true)
const error = ref("")
const product = ref(null)

// selected attributes (chips)
const selected = ref({}) // { Color: "Red", Size:"M" }

// ---- Helpers
const money = (v) =>
  Number(v || 0).toLocaleString(undefined, { style: "currency", currency: "USD" })

const inStock = computed(() => Number(product.value?.quantity || 0) > 0)
const rating = computed(() => Number(product.value?.ratings || 0))
const ratingRounded = computed(() => Math.round(rating.value * 2) / 2)

// build stars 1..5 (supports .5)
const stars = computed(() => {
  const r = ratingRounded.value
  return Array.from({ length: 5 }).map((_, i) => {
    const idx = i + 1
    if (r >= idx) return "full"
    if (r >= idx - 0.5) return "half"
    return "empty"
  })
})

const attributesEntries = computed(() => {
  const attrs = product.value?.attributes || {}
  return Object.entries(attrs) // [ [key, values[]], ...]
})

function chooseAttr(key, value) {
  selected.value = { ...selected.value, [key]: value }
}

function isSelected(key, value) {
  return selected.value?.[key] === value
}

function canAddToCart() {
  // require selecting all attributes if any exist
  const attrs = attributesEntries.value
  if (attrs.length === 0) return true
  return attrs.every(([k]) => Boolean(selected.value?.[k]))
}

// ---- API
async function fetchProduct() {
  loading.value = true
  error.value = ""

  try {
    const id = route.params.id
    const res = await axios.get(`${API_URL}/api/products/details/${id}`)
    product.value = res.data?.data ?? res.data ?? null

    // auto-select first option for each attribute (nice UX)
    const next = {}
    for (const [k, vals] of Object.entries(product.value?.attributes || {})) {
      if (Array.isArray(vals) && vals.length) next[k] = vals[0]
    }
    selected.value = next
  } catch (e) {
    product.value = null
    error.value = "Failed to load product."
  } finally {
    loading.value = false
  }
}

// ---- Actions (replace with your Pinia store)
async function addToCart() {
  if (!product.value) return
  if (!inStock.value) return
  if (!canAddToCart()) return

  // Example payload
  const item = {
    product_id: product.value.id,
    quantity: 1,
    attribute: { ...selected.value },
  }

  try {
    await axios.post(`${API_URL}/api/cart/add`, item, { withCredentials: true })
  } catch (e) {
    // show toast in your app
    alert(e?.response?.data?.message || "Failed to add to cart")
  }
}

async function buyNow() {
  await addToCart()
  router.push("/cart")
}

onMounted(fetchProduct)
</script>

<template>
  <div class="bg-white">
    <!-- Top bar -->
    <div class="mx-auto max-w-6xl px-4 pt-6">
      <button
        type="button"
        @click="router.back()"
        class="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm
               text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100 transition"
      >
        <span class="text-base">←</span>
        Back
      </button>
    </div>

    <!-- Error -->
    <div v-if="!loading && error" class="mx-auto max-w-6xl px-4 py-10">
      <div class="rounded-3xl border border-neutral-200 bg-white p-8 text-center">
        <div class="text-sm font-semibold text-neutral-900">Unable to load product</div>
        <div class="mt-1 text-sm text-neutral-600">{{ error }}</div>
        <button
          class="mt-4 rounded-2xl border border-neutral-900 bg-neutral-900 px-4 py-2 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
          @click="fetchProduct"
        >
          Retry
        </button>
      </div>
    </div>

    <!-- Skeleton -->
    <div v-else-if="loading" class="mx-auto max-w-6xl px-4 py-10">
      <div class="grid gap-6 lg:grid-cols-12">
        <div class="lg:col-span-6 rounded-3xl border border-neutral-200 bg-neutral-50 animate-pulse">
          <div class="aspect-square" />
        </div>

        <div class="lg:col-span-6 grid gap-6 lg:grid-cols-12">
          <div class="lg:col-span-8 rounded-3xl border border-neutral-200 bg-white p-6 animate-pulse space-y-3">
            <div class="h-6 w-2/3 bg-neutral-200 rounded" />
            <div class="h-4 w-1/3 bg-neutral-200 rounded" />
            <div class="h-10 w-1/2 bg-neutral-200 rounded-2xl mt-4" />
            <div class="h-4 w-full bg-neutral-200 rounded mt-6" />
            <div class="h-4 w-5/6 bg-neutral-200 rounded" />
            <div class="h-4 w-2/3 bg-neutral-200 rounded" />
          </div>
          <div class="lg:col-span-4 rounded-3xl border border-neutral-200 bg-white p-6 animate-pulse space-y-3">
            <div class="h-6 w-1/2 bg-neutral-200 rounded" />
            <div class="h-10 w-full bg-neutral-200 rounded-2xl" />
            <div class="h-10 w-full bg-neutral-200 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div v-else class="mx-auto max-w-6xl px-4 py-10">
      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Gallery -->
        <div class="lg:col-span-6">
          <div class="lg:sticky lg:top-6">
            <div class="rounded-3xl border border-neutral-200 bg-neutral-50 overflow-hidden">
              <div class="aspect-square">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="h-full w-full object-contain bg-white"
                  loading="lazy"
                />
              </div>
            </div>

            <!-- Optional thumbs (if you have product.images[]) -->
            <div v-if="product.images?.length" class="mt-3 flex gap-2 overflow-x-auto">
              <button
                v-for="(img, idx) in product.images"
                :key="idx"
                type="button"
                class="h-16 w-16 shrink-0 rounded-2xl border border-neutral-200 bg-white overflow-hidden"
              >
                <img :src="img" alt="" class="h-full w-full object-cover" />
              </button>
            </div>
          </div>
        </div>

        <!-- Info + Buy box -->
        <div class="lg:col-span-6 grid gap-6 lg:grid-cols-12">
          <!-- Main info -->
          <section class="lg:col-span-8 rounded-3xl border border-neutral-200 bg-white p-6">
            <h1 class="text-xl md:text-2xl font-semibold tracking-tight text-neutral-900">
              {{ product.name }}
            </h1>

            <!-- Price + rating -->
            <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div class="text-lg font-semibold text-neutral-900">
                {{ money(product.price) }}
              </div>

              <div class="flex items-center gap-2">
                <div class="flex items-center">
                  <template v-for="(s, i) in stars" :key="i">
                    <!-- star icons -->
                    <svg v-if="s === 'full'" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z"/>
                    </svg>

                    <svg v-else-if="s === 'half'" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 2.5c.4 0 .76.25.89.64l1.07 3.29c.14.43.54.72.99.72h3.46c.92 0 1.31 1.18.56 1.73l-2.8 2.03c-.35.25-.5.7-.36 1.1l1.07 3.29c.29.9-.74 1.64-1.5 1.09L10 14.4V2.5z"/>
                      <path opacity=".35" d="M10 14.4l-2.8 2.03c-.76.55-1.79-.19-1.5-1.09l1.07-3.29c.14-.4-.01-.85-.36-1.1l-2.8-2.03c-.75-.55-.36-1.73.56-1.73H7.6c.45 0 .85-.29.99-.72l1.07-3.29c.13-.39.49-.64.89-.64v11.9z"/>
                    </svg>

                    <svg v-else class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" opacity="0.25">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z"/>
                    </svg>
                  </template>
                </div>

                <div class="text-sm text-neutral-600">
                  {{ rating.toFixed(1) }}
                </div>
              </div>

              <span
                class="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium"
                :class="inStock ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'"
              >
                {{ inStock ? "In stock" : "Out of stock" }}
              </span>
            </div>

            <!-- Attributes as chips -->
            <div v-if="attributesEntries.length" class="mt-6 space-y-4">
              <div
                v-for="[key, options] in attributesEntries"
                :key="key"
                class="space-y-2"
              >
                <div class="text-sm font-semibold text-neutral-900">{{ key }}</div>

                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="opt in options"
                    :key="opt"
                    type="button"
                    @click="chooseAttr(key, opt)"
                    class="rounded-full border px-3 py-1.5 text-sm transition"
                    :class="isSelected(key, opt)
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 active:bg-neutral-100'"
                  >
                    {{ opt }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Details -->
            <div class="mt-8">
              <h2 class="text-base font-semibold text-neutral-900">Product details</h2>

              <div class="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                <div class="rounded-2xl border border-neutral-200 bg-white p-3">
                  <div class="text-xs text-neutral-500">Category</div>
                  <div class="mt-1 font-medium text-neutral-900">
                    {{ product.category || "-" }}
                  </div>
                </div>

                <div class="rounded-2xl border border-neutral-200 bg-white p-3">
                  <div class="text-xs text-neutral-500">Brand</div>
                  <div class="mt-1 font-medium text-neutral-900">
                    {{ product.supplier || "-" }}
                  </div>
                </div>

                <div v-if="product.subcategory" class="rounded-2xl border border-neutral-200 bg-white p-3">
                  <div class="text-xs text-neutral-500">Subcategory</div>
                  <div class="mt-1 font-medium text-neutral-900">
                    {{ product.subcategory }}
                  </div>
                </div>
              </div>

              <p v-if="product.description" class="mt-4 text-sm text-neutral-700 leading-relaxed">
                {{ product.description }}
              </p>
            </div>
          </section>

          <!-- Buy box -->
          <aside class="lg:col-span-4">
            <div class="lg:sticky lg:top-6 rounded-3xl border border-neutral-200 bg-white p-6">
              <div class="text-sm text-neutral-500">Price</div>
              <div class="mt-1 text-xl font-semibold text-neutral-900">
                {{ money(product.price) }}
              </div>

              <div class="mt-4 text-xs text-neutral-500">
                Selected:
                <span v-if="attributesEntries.length" class="text-neutral-900 font-medium">
                  {{ Object.values(selected).join(" • ") }}
                </span>
                <span v-else class="text-neutral-900 font-medium">—</span>
              </div>

              <div v-if="attributesEntries.length && !canAddToCart()" class="mt-3 text-xs text-rose-600">
                Please choose all options before adding to cart.
              </div>

              <button
                type="button"
                class="mt-5 inline-flex w-full items-center justify-center rounded-2xl
                       border border-neutral-900 bg-neutral-900 px-5 py-3 text-sm font-medium text-white
                       hover:bg-neutral-800 active:bg-neutral-700 transition
                       disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="!inStock || !canAddToCart()"
                @click="addToCart"
              >
                Add to cart
              </button>

              <button
                type="button"
                class="mt-2 inline-flex w-full items-center justify-center rounded-2xl
                       border border-neutral-200 bg-white px-5 py-3 text-sm font-medium text-neutral-900
                       hover:bg-neutral-50 active:bg-neutral-100 transition
                       disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="!inStock || !canAddToCart()"
                @click="buyNow"
              >
                Buy now
              </button>

              <div class="mt-4 text-xs text-neutral-500 text-center">
                Secure checkout • Fast delivery • Easy returns
              </div>
            </div>
          </aside>
        </div>
      </div>

      <!-- Related + comments (placeholders) -->
      <div class="mt-10 space-y-6">
        <div class="flex items-end justify-between">
          <h3 class="text-base font-semibold text-neutral-900">You may also like</h3>
          <RouterLink to="/products" class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4">
            View all
          </RouterLink>
        </div>

        <!-- Replace with your HorizontalList component -->
        <div class="rounded-3xl border border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-600">
          Related products list goes here…
        </div>

        <!-- Replace with your Comment component -->
        <div class="rounded-3xl border border-neutral-200 bg-white p-6">
          <div class="text-base font-semibold text-neutral-900">Reviews</div>
          <div class="mt-2 text-sm text-neutral-600">Comments component goes here…</div>
        </div>
      </div>
    </div>
  </div>
</template>