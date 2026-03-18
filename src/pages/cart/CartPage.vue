<script setup>
import { computed, onMounted, ref } from "vue"
import { RouterLink } from "vue-router"

// If you already have Pinia cart store, replace local state with store.
const loading = ref(true)

// Demo structure matches your Svelte:
const cartItems = ref([]) // [{id, product:{id,name,image}, price, quantity}]
const cartSummary = ref({
  subtotal_price: 0,
  discount: 0,
  tax: 0,
  total_price: 0,
})

const API_URL = import.meta.env.VITE_API_URL || ""

const imgUrl = (img) => {
  if (!img) return "https://picsum.photos/seed/cart/600/600"
  const clean = String(img).replace("public", "")
  return `${API_URL}/storage${clean}`
}

const money = (v) =>
  Number(v || 0).toLocaleString(undefined, { style: "currency", currency: "USD" })

// Optional: compute summary if backend doesn't provide it
const computedSubtotal = computed(() =>
  cartItems.value.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1), 0)
)

function recalcSummary() {
  const subtotal = computedSubtotal.value
  const discount = cartSummary.value.discount || 0
  const tax = cartSummary.value.tax || 0
  cartSummary.value.subtotal_price = subtotal
  cartSummary.value.total_price = Math.max(0, subtotal - discount + tax)
}

function incQty(item) {
  item.quantity = (item.quantity || 1) + 1
  recalcSummary()
}

function decQty(item) {
  item.quantity = Math.max(1, (item.quantity || 1) - 1)
  recalcSummary()
}

function removeItem(id) {
  cartItems.value = cartItems.value.filter((x) => x.id !== id)
  recalcSummary()
}

// Demo load: replace with your API/store call
async function loadCart() {
  loading.value = true
  try {
    // replace this with your store: await cartStore.getCurrentCart()
    // cartItems.value = cartStore.items
    // cartSummary.value = cartStore.summary

    // demo
    cartItems.value = [
      {
        id: 1,
        product: { id: 101, name: "Minimal Sneakers", image: "public/demo/sneaker.jpg" },
        price: 49.99,
        quantity: 1,
      },
      {
        id: 2,
        product: { id: 102, name: "Everyday Hoodie", image: "public/demo/hoodie.jpg" },
        price: 39.99,
        quantity: 2,
      },
    ]
    cartSummary.value.discount = 5
    cartSummary.value.tax = 2.5
    recalcSummary()
  } finally {
    loading.value = false
  }
}

onMounted(loadCart)
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">
      <!-- Header -->
      <div class="flex items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">My Cart</h1>
          <p class="mt-1 text-sm text-neutral-600">
            {{ cartItems.length }} item<span v-if="cartItems.length !== 1">s</span>
          </p>
        </div>

        <RouterLink
          to="/products"
          class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4"
        >
          Continue shopping
        </RouterLink>
      </div>

      <!-- Empty -->
      <div
        v-if="!loading && cartItems.length === 0"
        class="mt-8 rounded-3xl border border-neutral-200 bg-white p-10 text-center"
      >
        <div class="mx-auto mb-4 h-14 w-14 rounded-2xl border border-neutral-200 bg-neutral-50 grid place-items-center">
          🛒
        </div>
        <div class="text-base font-semibold text-neutral-900">Your cart is empty</div>
        <div class="mt-1 text-sm text-neutral-600">Add items to continue checkout.</div>

        <RouterLink
          to="/products"
          class="mt-5 inline-flex rounded-2xl border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm text-white
                 hover:bg-neutral-800 active:bg-neutral-700 transition"
        >
          Browse products
        </RouterLink>
      </div>

      <!-- Main -->
      <div v-else class="mt-8 grid gap-6 lg:grid-cols-12">
        <!-- Items -->
        <div class="lg:col-span-8 space-y-3">
          <!-- Loading skeleton -->
          <div v-if="loading" class="space-y-3">
            <div
              v-for="i in 3"
              :key="i"
              class="rounded-3xl border border-neutral-200 bg-neutral-50 p-4 animate-pulse"
            >
              <div class="flex gap-4">
                <div class="h-24 w-24 rounded-2xl bg-neutral-200" />
                <div class="flex-1 space-y-2">
                  <div class="h-4 w-1/2 rounded bg-neutral-200" />
                  <div class="h-4 w-1/3 rounded bg-neutral-200" />
                  <div class="h-9 w-40 rounded-2xl bg-neutral-200 mt-4" />
                </div>
              </div>
            </div>
          </div>

          <!-- Cart items -->
          <div
            v-else
            v-for="item in cartItems"
            :key="item.id"
            class="rounded-3xl border border-neutral-200 bg-white p-4"
          >
            <div class="flex gap-4">
              <RouterLink :to="`/products/${item.product?.id}`" class="shrink-0">
                <img
                  :src="imgUrl(item.product?.image)"
                  :alt="item.product?.name"
                  class="h-24 w-24 rounded-2xl border border-neutral-200 object-cover bg-neutral-50"
                  loading="lazy"
                />
              </RouterLink>

              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0">
                    <RouterLink
                      :to="`/products/${item.product?.id}`"
                      class="text-sm font-semibold text-neutral-900 hover:underline underline-offset-4 line-clamp-1"
                    >
                      {{ item.product?.name }}
                    </RouterLink>
                    <div class="mt-1 text-sm text-neutral-600">
                      {{ money(item.price) }}
                    </div>
                  </div>

                  <button
                    type="button"
                    class="h-10 px-3 rounded-2xl border border-neutral-200 bg-white text-sm text-neutral-900
                           hover:bg-neutral-100 active:bg-neutral-200 transition"
                    @click="removeItem(item.id)"
                  >
                    Remove
                  </button>
                </div>

                <!-- Qty + line total -->
                <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div class="inline-flex items-center rounded-2xl border border-neutral-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      class="h-10 w-10 grid place-items-center hover:bg-neutral-100 active:bg-neutral-200 transition"
                      @click="decQty(item)"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <div class="h-10 min-w-12 grid place-items-center text-sm font-medium text-neutral-900">
                      {{ item.quantity }}
                    </div>
                    <button
                      type="button"
                      class="h-10 w-10 grid place-items-center hover:bg-neutral-100 active:bg-neutral-200 transition"
                      @click="incQty(item)"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <div class="text-sm font-semibold text-neutral-900">
                    {{ money((item.price || 0) * (item.quantity || 1)) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div class="lg:col-span-4">
          <div
            class="lg:sticky lg:top-6 rounded-3xl border border-neutral-200 bg-white p-5"
          >
            <div class="flex items-center justify-between">
              <h2 class="text-base font-semibold text-neutral-900">Order Summary</h2>
              <span class="text-xs text-neutral-500">{{ cartItems.length }} items</span>
            </div>

            <div v-if="loading" class="mt-5 space-y-3 animate-pulse">
              <div class="h-4 bg-neutral-200 rounded" />
              <div class="h-4 bg-neutral-200 rounded" />
              <div class="h-4 bg-neutral-200 rounded" />
              <div class="h-6 bg-neutral-200 rounded mt-2" />
              <div class="h-10 bg-neutral-200 rounded-2xl mt-4" />
            </div>

            <div v-else class="mt-5 space-y-3">
              <div class="flex items-center justify-between text-sm">
                <span class="text-neutral-600">Subtotal</span>
                <span class="text-neutral-900 font-medium">{{ money(cartSummary.subtotal_price) }}</span>
              </div>

              <div class="flex items-center justify-between text-sm">
                <span class="text-neutral-600">Discount</span>
                <span class="text-neutral-900 font-medium">- {{ money(cartSummary.discount) }}</span>
              </div>

              <div class="flex items-center justify-between text-sm">
                <span class="text-neutral-600">Tax</span>
                <span class="text-neutral-900 font-medium">{{ money(cartSummary.tax) }}</span>
              </div>

              <div class="pt-3 border-t border-neutral-200 flex items-center justify-between">
                <span class="text-sm font-semibold text-neutral-900">Total</span>
                <span class="text-sm font-semibold text-neutral-900">{{ money(cartSummary.total_price) }}</span>
              </div>

              <RouterLink
                to="/payment"
                class="mt-4 inline-flex w-full items-center justify-center rounded-2xl
                       border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white
                       hover:bg-neutral-800 active:bg-neutral-700 transition"
              >
                Proceed to Payment
              </RouterLink>

              <p class="text-xs text-neutral-500 text-center">
                Secure checkout • Fast delivery • Easy returns
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>