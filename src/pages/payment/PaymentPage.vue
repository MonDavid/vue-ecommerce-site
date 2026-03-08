<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue"
import { loadStripe } from "@stripe/stripe-js"
import axios from "axios"

// ENV
const API_URL = import.meta.env.VITE_API_URL || ""
const STRIPE_PK = import.meta.env.VITE_STRIPE_PK || "" // <- set this in .env
const RETURN_URL = import.meta.env.VITE_STRIPE_RETURN_URL || `${window.location.origin}/payment/success`

// UI state
const loading = ref(true)
const submitting = ref(false)
const errorMsg = ref("")
const method = ref("card") // card | cod

// Stripe state
const stripe = ref(null)
const elements = ref(null)
const clientSecret = ref("")
const paymentElement = ref(null)

const cardHolderName = ref("")

const canSubmit = computed(() => {
  if (method.value !== "card") return false
  if (!cardHolderName.value.trim()) return false
  if (!stripe.value || !elements.value || !clientSecret.value) return false
  return !submitting.value
})

async function initStripe() {
  loading.value = true
  errorMsg.value = ""

  try {
    if (!STRIPE_PK) throw new Error("Missing VITE_STRIPE_PK in .env")

    stripe.value = await loadStripe(STRIPE_PK)
    if (!stripe.value) throw new Error("Stripe failed to initialize")

    // Create PaymentIntent
    const res = await axios.post(
      `${API_URL}/api/create-payment-intent`,
      {},
      { withCredentials: true }
    )
    clientSecret.value = res.data?.clientSecret
    if (!clientSecret.value) throw new Error("Missing clientSecret from server")

    // Flat-ish appearance (Stripe still controls internals)
    const appearance = {
      theme: "stripe",
      variables: {
        colorPrimary: "#0a0a0a",
        colorBackground: "#ffffff",
        colorText: "#111827",
        colorDanger: "#e11d48",
        borderRadius: "12px",
        spacingUnit: "4px",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
      },
      rules: {
        ".Input": { border: "1px solid #e5e7eb" },
        ".Input:focus": { border: "1px solid #d1d5db" },
      },
    }

    elements.value = stripe.value.elements({ clientSecret: clientSecret.value, appearance })
    paymentElement.value = elements.value.create("payment")
    paymentElement.value.mount("#payment-element")
  } catch (e) {
    errorMsg.value = e?.message || "Payment setup failed."
  } finally {
    loading.value = false
  }
}

async function submitPayment() {
  errorMsg.value = ""
  if (!canSubmit.value) return

  submitting.value = true
  try {
    // Validates Payment Element fields
    const { error: submitError } = await elements.value.submit()
    if (submitError) throw submitError

    const { error } = await stripe.value.confirmPayment({
      elements: elements.value,
      clientSecret: clientSecret.value,
      confirmParams: {
        return_url: RETURN_URL,
        payment_method_data: {
          billing_details: { name: cardHolderName.value.trim() },
        },
      },
    })

    // If error exists, it means Stripe did not redirect and we should show it
    if (error) throw error
  } catch (e) {
    errorMsg.value = e?.message || "Payment failed. Please try again."
    submitting.value = false
  }
}

onMounted(initStripe)

onBeforeUnmount(() => {
  try {
    paymentElement.value?.destroy?.()
  } catch {}
})
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">
      <!-- Header -->
      <div class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">Payment</h1>
        <p class="text-sm text-neutral-600">
          Choose a method and complete checkout securely.
        </p>
      </div>

      <!-- Error banner -->
      <div
        v-if="errorMsg"
        class="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
      >
        {{ errorMsg }}
      </div>

      <div class="mt-8 grid gap-6 lg:grid-cols-12">
        <!-- Left: Method + Payment -->
        <div class="lg:col-span-8 space-y-6">
          <!-- Methods -->
          <div class="rounded-3xl border border-neutral-200 bg-white p-5">
            <div class="text-sm font-semibold text-neutral-900">Payment method</div>

            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <!-- Card -->
              <button
                type="button"
                @click="method = 'card'"
                class="text-left rounded-2xl border p-4 transition"
                :class="method === 'card'
                  ? 'border-neutral-900 bg-neutral-50'
                  : 'border-neutral-200 bg-white hover:bg-neutral-50'"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <div class="text-sm font-semibold text-neutral-900">Credit / Debit Card</div>
                    <div class="mt-1 text-xs text-neutral-600">Pay securely with Stripe.</div>
                  </div>
                  <span
                    class="h-5 w-5 rounded-full border grid place-items-center"
                    :class="method === 'card' ? 'border-neutral-900' : 'border-neutral-300'"
                  >
                    <span v-if="method === 'card'" class="h-2.5 w-2.5 rounded-full bg-neutral-900"></span>
                  </span>
                </div>
              </button>

              <!-- COD -->
              <button
                type="button"
                disabled
                class="text-left rounded-2xl border border-neutral-200 bg-white p-4 opacity-60 cursor-not-allowed"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <div class="text-sm font-semibold text-neutral-900">Cash on delivery</div>
                    <div class="mt-1 text-xs text-neutral-600">Coming soon.</div>
                  </div>
                  <span class="text-[11px] px-2 py-1 rounded-full border border-neutral-200 bg-neutral-50 text-neutral-700">
                    soon
                  </span>
                </div>
              </button>
            </div>
          </div>

          <!-- Payment Form -->
          <form
            class="rounded-3xl border border-neutral-200 bg-white p-5"
            @submit.prevent="submitPayment"
          >
            <div class="flex items-center justify-between">
              <div class="text-sm font-semibold text-neutral-900">Card details</div>
              <div v-if="loading" class="text-xs text-neutral-500">Loading…</div>
            </div>

            <div class="mt-4">
              <label class="text-xs text-neutral-500">Cardholder name</label>
              <input
                v-model="cardHolderName"
                type="text"
                autocomplete="cc-name"
                :disabled="loading || submitting || method !== 'card'"
                class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                       focus:outline-none focus:ring-2 focus:ring-neutral-300 disabled:opacity-60"
                placeholder="Full name"
              />
            </div>

            <!-- Stripe element container -->
            <div class="mt-4">
              <div
                v-if="loading"
                class="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 space-y-3 animate-pulse"
              >
                <div class="h-4 w-40 rounded bg-neutral-200"></div>
                <div class="h-11 rounded bg-neutral-200"></div>
                <div class="h-11 rounded bg-neutral-200"></div>
              </div>

              <div
                v-else
                class="rounded-2xl border border-neutral-200 bg-white p-4"
              >
                <div id="payment-element"></div>
              </div>
            </div>

            <button
              type="submit"
              :disabled="!canSubmit"
              class="mt-5 inline-flex w-full items-center justify-center rounded-2xl
                     border border-neutral-900 bg-neutral-900 px-5 py-3 text-sm font-medium text-white
                     hover:bg-neutral-800 active:bg-neutral-700 transition
                     disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="submitting">Processing…</span>
              <span v-else>Pay now</span>
            </button>

            <p class="mt-3 text-center text-xs text-neutral-500">
              Secured by Stripe • Your card info is never stored on our servers
            </p>
          </form>
        </div>

        <!-- Right: Summary (optional) -->
        <aside class="lg:col-span-4">
          <div class="lg:sticky lg:top-6 rounded-3xl border border-neutral-200 bg-white p-5">
            <div class="text-sm font-semibold text-neutral-900">Summary</div>

            <div class="mt-4 space-y-2 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-neutral-600">Subtotal</span>
                <span class="text-neutral-900 font-medium">—</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-neutral-600">Discount</span>
                <span class="text-neutral-900 font-medium">—</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-neutral-600">Tax</span>
                <span class="text-neutral-900 font-medium">—</span>
              </div>

              <div class="pt-3 mt-3 border-t border-neutral-200 flex items-center justify-between">
                <span class="text-neutral-900 font-semibold">Total</span>
                <span class="text-neutral-900 font-semibold">—</span>
              </div>
            </div>

            <RouterLink
              to="/cart"
              class="mt-5 inline-flex w-full items-center justify-center rounded-2xl
                     border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900
                     hover:bg-neutral-50 active:bg-neutral-100 transition"
            >
              Back to cart
            </RouterLink>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>