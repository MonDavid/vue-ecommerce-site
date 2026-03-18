<script setup>
import { ref, computed, onMounted } from "vue"
import { RouterLink } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""

const loading = ref(false)
const error = ref("")
const orders = ref([]) // flat list from API
const expanded = ref(new Set()) // order ids expanded

// Optional: quick filters
const statusFilter = ref("all") // all | completed | pending | cancelled

// Helpers
const imgUrl = (path) => {
  // your old logic: PUBLIC_API_URL + "/storage" + image.replace("public","")
  if (!path) return "https://picsum.photos/seed/order/300/300"
  const clean = String(path).replace("public", "")
  return `${API_URL}/storage${clean}`
}

const money = (v) =>
  Number(v || 0).toLocaleString(undefined, { style: "currency", currency: "USD" })

const statusUi = (statusRaw) => {
  const s = String(statusRaw || "").toLowerCase()
  if (s.includes("complete") || s.includes("paid")) {
    return { label: statusRaw, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
  }
  if (s.includes("cancel")) {
    return { label: statusRaw, cls: "bg-rose-50 text-rose-700 border-rose-200" }
  }
  return { label: statusRaw || "Pending", cls: "bg-amber-50 text-amber-700 border-amber-200" }
}

const normalizedOrders = computed(() => {
  const list = Array.isArray(orders.value) ? orders.value : []

  // filter
  const filtered =
    statusFilter.value === "all"
      ? list
      : list.filter((o) => String(o.status || "").toLowerCase().includes(statusFilter.value))

  // sort latest first (best effort)
  return [...filtered].sort((a, b) => {
    const da = new Date(a.order_date || a.created_at || 0).getTime()
    const db = new Date(b.order_date || b.created_at || 0).getTime()
    return db - da
  })
})

const groupedOrders = computed(() => {
  // group by date label like your key
  const map = new Map()
  for (const o of normalizedOrders.value) {
    const key = o.group_key || o.order_date || (o.created_at ? String(o.created_at).slice(0, 10) : "Unknown date")
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(o)
  }
  return Array.from(map.entries())
})

function isExpanded(id) {
  return expanded.value.has(id)
}
function toggleExpand(id) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}

// API: adjust endpoint to your Laravel route
async function fetchOrders() {
  loading.value = true
  error.value = ""

  try {
    // Example endpoint: GET /api/orders
    const res = await axios.get(`${API_URL}/api/orders`, { withCredentials: true })
    orders.value = res.data?.data ?? res.data ?? []
  } catch (e) {
    error.value = "Failed to load orders. Please try again."
    orders.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">
      <!-- Header -->
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">Your Orders</h1>
          <p class="mt-1 text-sm text-neutral-600">
            Track purchases, view items, and check payment status.
          </p>
        </div>

        <!-- Filter -->
        <div class="flex items-center gap-2">
          <span class="text-sm text-neutral-600">Status:</span>
          <select
            v-model="statusFilter"
            class="h-10 rounded-2xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900
                   focus:outline-none focus:ring-2 focus:ring-neutral-300"
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <!-- States -->
      <div v-if="loading" class="mt-8 space-y-4">
        <div v-for="i in 3" :key="i" class="rounded-3xl border border-neutral-200 bg-neutral-50 p-5 animate-pulse">
          <div class="h-4 w-40 bg-neutral-200 rounded"></div>
          <div class="mt-3 h-3 w-64 bg-neutral-200 rounded"></div>
          <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="j in 3" :key="j" class="h-24 rounded-2xl bg-neutral-200"></div>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="mt-8 rounded-3xl border border-neutral-200 bg-white p-6">
        <div class="text-sm font-semibold text-neutral-900">Something went wrong</div>
        <div class="mt-1 text-sm text-neutral-600">{{ error }}</div>
        <button
          class="mt-4 rounded-2xl border border-neutral-900 bg-neutral-900 px-4 py-2 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
          @click="fetchOrders"
        >
          Retry
        </button>
      </div>

      <div v-else-if="groupedOrders.length === 0" class="mt-8 rounded-3xl border border-neutral-200 bg-white p-10 text-center">
        <div class="text-base font-semibold text-neutral-900">No orders found</div>
        <div class="mt-1 text-sm text-neutral-600">When you buy something, it will appear here.</div>
        <RouterLink
          to="/products"
          class="mt-5 inline-flex rounded-2xl border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
        >
          Browse products
        </RouterLink>
      </div>

      <!-- Orders -->
      <div v-else class="mt-8 space-y-8">
        <section v-for="[groupKey, list] in groupedOrders" :key="groupKey" class="space-y-3">
          <div class="text-sm font-semibold text-neutral-900">
            {{ groupKey }}
          </div>

          <article
            v-for="o in list"
            :key="o.id"
            class="rounded-3xl border border-neutral-200 bg-white overflow-hidden"
          >
            <!-- Order summary row -->
            <div class="p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div>
                  <div class="text-xs text-neutral-500">Order</div>
                  <div class="text-sm font-semibold text-neutral-900">
                    {{ o.order_number || `#${o.id}` }}
                  </div>
                </div>

                <div>
                  <div class="text-xs text-neutral-500">Date</div>
                  <div class="text-sm text-neutral-900">
                    {{ o.order_date || (o.created_at ? String(o.created_at).slice(0, 10) : "-") }}
                  </div>
                </div>

                <div>
                  <div class="text-xs text-neutral-500">Total</div>
                  <div class="text-sm font-semibold text-neutral-900">
                    {{ money(o.total || o.total_amount) }}
                  </div>
                </div>

                <div class="inline-flex items-center">
                  <span
                    class="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium"
                    :class="statusUi(o.status).cls"
                  >
                    {{ statusUi(o.status).label }}
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="h-10 rounded-2xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900
                         hover:bg-neutral-100 active:bg-neutral-200 transition"
                  @click="toggleExpand(o.id)"
                >
                  {{ isExpanded(o.id) ? "Hide items" : "View items" }}
                </button>

                <RouterLink
                  v-if="o.id"
                  :to="`/orders/${o.id}`"
                  class="h-10 inline-flex items-center rounded-2xl border border-neutral-900 bg-neutral-900 px-4
                         text-sm text-white hover:bg-neutral-800 active:bg-neutral-700 transition"
                >
                  Details
                </RouterLink>
              </div>
            </div>

            <!-- Items (expand) -->
            <div v-if="isExpanded(o.id)" class="border-t border-neutral-200 bg-neutral-50 p-5">
              <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div
                  v-for="it in (o.order_item || o.items || [])"
                  :key="it.id || `${o.id}-${it.product_id}`"
                  class="rounded-2xl border border-neutral-200 bg-white p-3 flex gap-3"
                >
                  <img
                    :src="imgUrl(it?.product?.image || it?.product_image)"
                    alt=""
                    class="h-20 w-20 rounded-xl border border-neutral-200 object-cover bg-neutral-50"
                    loading="lazy"
                  />

                  <div class="min-w-0 flex-1">
                    <div class="text-sm font-semibold text-neutral-900 line-clamp-1">
                      {{ it?.product?.name || it?.product_name || "Product" }}
                    </div>

                    <div class="mt-1 text-xs text-neutral-600 flex items-center gap-2">
                      <span>Qty: {{ it.quantity || 1 }}</span>
                      <span class="text-neutral-300">•</span>
                      <span>{{ money(it.price || it.unit_price) }}</span>
                    </div>

                    <div class="mt-3 flex items-center justify-between">
                      <RouterLink
                        :to="`/products/${it.product_id || it?.product?.id}`"
                        class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4"
                      >
                        View product
                      </RouterLink>

                      <div class="text-xs text-neutral-500">
                        {{ money((it.price || it.unit_price) * (it.quantity || 1)) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </section>
      </div>
    </div>
  </div>
</template>