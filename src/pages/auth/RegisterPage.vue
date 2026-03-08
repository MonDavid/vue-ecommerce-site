<script setup>
import { ref } from "vue"
import { RouterLink, useRouter } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""
const router = useRouter()

const name = ref("")
const email = ref("")
const password = ref("")
const passwordConfirmation = ref("")

const loading = ref(false)
const errorMsg = ref("")

async function register() {
  loading.value = true
  errorMsg.value = ""

  try {
    await axios.get(`${API_URL}/sanctum/csrf-cookie`, { withCredentials: true })

    await axios.post(
      `${API_URL}/register`,
      {
        name: name.value,
        email: email.value,
        password: password.value,
        password_confirmation: passwordConfirmation.value,
      },
      { withCredentials: true }
    )

    router.push("/") // or /account
  } catch (e) {
    // Laravel validation errors often come in e.response.data.errors
    const msg =
      e?.response?.data?.message ||
      (e?.response?.data?.errors ? Object.values(e.response.data.errors).flat().join(" ") : "") ||
      "Register failed."
    errorMsg.value = msg
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <div class="mx-auto max-w-6xl px-4 py-12">
      <div class="grid gap-10 lg:grid-cols-12 items-center">
        <!-- Left -->
        <div class="lg:col-span-6">
          <div class="max-w-md">
            <h1 class="text-3xl font-semibold tracking-tight text-neutral-900">Create account</h1>
            <p class="mt-2 text-sm text-neutral-600">
              Register to save favorites, checkout faster, and track orders.
            </p>

            <div class="mt-8 rounded-3xl border border-neutral-200 bg-white p-6">
              <div
                v-if="errorMsg"
                class="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {{ errorMsg }}
              </div>

              <form class="space-y-4" @submit.prevent="register">
                <div>
                  <label class="text-xs text-neutral-500">Full name</label>
                  <input
                    v-model="name"
                    type="text"
                    autocomplete="name"
                    required
                    class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label class="text-xs text-neutral-500">Email</label>
                  <input
                    v-model="email"
                    type="email"
                    autocomplete="email"
                    required
                    class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label class="text-xs text-neutral-500">Password</label>
                  <input
                    v-model="password"
                    type="password"
                    autocomplete="new-password"
                    required
                    class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label class="text-xs text-neutral-500">Confirm password</label>
                  <input
                    v-model="passwordConfirmation"
                    type="password"
                    autocomplete="new-password"
                    required
                    class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  :disabled="loading"
                  class="h-11 w-full rounded-2xl border border-neutral-900 bg-neutral-900 px-4 text-sm font-medium text-white
                         hover:bg-neutral-800 active:bg-neutral-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {{ loading ? "Creating..." : "Create account" }}
                </button>

                <p class="text-center text-sm text-neutral-600">
                  Already have an account?
                  <RouterLink
                    to="/login"
                    class="text-neutral-900 font-medium underline underline-offset-4"
                  >
                    Login
                  </RouterLink>
                </p>
              </form>
            </div>
          </div>
        </div>

        <!-- Right -->
        <div class="lg:col-span-6">
          <div class="rounded-3xl border border-neutral-200 bg-neutral-50 p-10">
            <div class="max-w-md">
              <div class="text-sm font-semibold text-neutral-900">Mini Shop</div>
              <h2 class="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
                One account, everything saved.
              </h2>
              <p class="mt-2 text-sm text-neutral-600">
                Favorites, checkout, address book (optional), and order tracking.
              </p>

              <div class="mt-8 rounded-2xl border border-neutral-200 bg-white p-4">
                <div class="text-sm font-semibold text-neutral-900">Privacy</div>
                <div class="mt-1 text-xs text-neutral-600">
                  We use secure cookies (Sanctum). Your password is hashed server-side.
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>