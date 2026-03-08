<script setup>
import { login } from "@/stores/auth/login"
import { ref } from "vue"
import { RouterLink, useRouter } from "vue-router"
const router = useRouter()

const email = ref("")
const password = ref("")
const remember = ref(true)

const loading = ref(false)
const errorMsg = ref("")

async function onLogin() {
  loading.value = true
  errorMsg.value = ""

  try {

    // const res = await login(JSON.stringify({ email: email.value, password: password.value }));
    const res = await login({ email: email.value, password: password.value });
    console.log(res)

    router.push("/") // or /account
  } catch (e) {
    console.log(e)
    errorMsg.value = e?.response?.data?.message || "Invalid credentials."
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
            <h1 class="text-3xl font-semibold tracking-tight text-neutral-900">Welcome back</h1>
            <p class="mt-2 text-sm text-neutral-600">
              Log in to continue shopping and track your orders.
            </p>

            <div class="mt-8 rounded-3xl border border-neutral-200 bg-white p-6">
              <div v-if="errorMsg"
                class="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {{ errorMsg }}
              </div>

              <form class="space-y-4" @submit.prevent="onLogin">
                <div>
                  <label class="text-xs text-neutral-500">Email</label>
                  <input v-model="email" type="email" autocomplete="email" required class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300" placeholder="you@example.com" />
                </div>

                <div>
                  <label class="text-xs text-neutral-500">Password</label>
                  <input v-model="password" type="password" autocomplete="current-password" required class="mt-2 h-11 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm
                           focus:outline-none focus:ring-2 focus:ring-neutral-300" placeholder="••••••••" />
                </div>

                <div class="flex items-center justify-between">
                  <label class="inline-flex items-center gap-2 text-sm text-neutral-700">
                    <input v-model="remember" type="checkbox" class="h-4 w-4 rounded border-neutral-300" />
                    Remember me
                  </label>

                  <RouterLink to="/forgot-password"
                    class="text-sm text-neutral-700 hover:text-neutral-900 underline underline-offset-4">
                    Forgot password?
                  </RouterLink>
                </div>

                <button type="submit" :disabled="loading"
                  class="h-11 w-full rounded-2xl border border-neutral-900 bg-neutral-900 px-4 text-sm font-medium text-white
                         hover:bg-neutral-800 active:bg-neutral-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ loading ? "Logging in..." : "Login" }}
                </button>

                <p class="text-center text-sm text-neutral-600">
                  Don’t have an account?
                  <RouterLink to="/register" class="text-neutral-900 font-medium underline underline-offset-4">
                    Create one
                  </RouterLink>
                </p>
              </form>
            </div>
          </div>
        </div>

        <!-- Right (simple visual panel) -->
        <div class="lg:col-span-6">
          <div class="rounded-3xl border border-neutral-200 bg-neutral-50 p-10">
            <div class="max-w-md">
              <div class="text-sm font-semibold text-neutral-900">Mini Shop</div>
              <h2 class="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
                Fast checkout. Clean experience.
              </h2>
              <p class="mt-2 text-sm text-neutral-600">
                Sign in to manage your cart, favorites, and orders in one place.
              </p>

              <div class="mt-8 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl border border-neutral-200 bg-white p-4">
                  <div class="text-sm font-semibold text-neutral-900">Orders</div>
                  <div class="mt-1 text-xs text-neutral-600">Track status & history</div>
                </div>
                <div class="rounded-2xl border border-neutral-200 bg-white p-4">
                  <div class="text-sm font-semibold text-neutral-900">Favorites</div>
                  <div class="mt-1 text-xs text-neutral-600">Save items you like</div>
                </div>
                <div class="rounded-2xl border border-neutral-200 bg-white p-4">
                  <div class="text-sm font-semibold text-neutral-900">Secure</div>
                  <div class="mt-1 text-xs text-neutral-600">Sanctum + cookies</div>
                </div>
                <div class="rounded-2xl border border-neutral-200 bg-white p-4">
                  <div class="text-sm font-semibold text-neutral-900">Fast</div>
                  <div class="mt-1 text-xs text-neutral-600">Optimized UI</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>