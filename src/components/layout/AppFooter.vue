<script setup>
import { RouterLink } from "vue-router"
import facebook from "@/assets/icons/facebook.svg"
import instagram from "@/assets/icons/instagram.svg"
import twitter from "@/assets/icons/twitter.svg"
import tiktok from "@/assets/icons/tiktok.svg"

const year = new Date().getFullYear()

const links = {
  quick: [
    { label: "Home", to: "/" },
    { label: "Products", to: "/products" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/contact" },
  ],
  explore: [
    { label: "Bestsellers", to: "/products?sort=bestseller" },
    { label: "On Sale", to: "/products?filter=sale" },
    { label: "New Arrivals", to: "/products?sort=new" },
  ],
  help: [
    { label: "Track Order", to: "/orders" },
    { label: "FAQs", to: "/faq" },
    { label: "Returns", to: "/returns" },
  ],
}


const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: facebook },
  { label: "Instagram", href: "https://instagram.com", icon: instagram },
  { label: "X", href: "https://x.com", icon: twitter },
  { label: "TikTok", href: "https://tiktok.com", icon: tiktok },
]
</script>

<template>
  <footer class="border-t border-neutral-200 bg-white">
    <!-- Top -->
    <div class="mx-auto max-w-6xl px-4 py-10">
      <div class="grid gap-10 md:grid-cols-12">
        <!-- Brand / short description -->
        <div class="md:col-span-4">
          <div class="flex items-center gap-2">
            <div class="h-10 w-10 rounded-xl border border-neutral-200 grid place-items-center text-sm font-semibold">
              MS
            </div>
            <div class="leading-tight">
              <div class="text-base font-semibold text-neutral-900">Mini Shop</div>
              <div class="text-xs text-neutral-500">Simple. Fast. Secure.</div>
            </div>
          </div>

          <p class="mt-4 text-sm text-neutral-600 max-w-sm">
            Quality products with a smooth checkout experience. Built for speed, designed to feel calm.
          </p>

          <!-- Socials -->
          <div class="mt-5 flex items-center gap-2">
            <a v-for="s in socials" :key="s.label" :href="s.href" target="_blank" rel="noreferrer" class="inline-flex h-10 w-10 items-center justify-center rounded-xl
                     border border-neutral-200 bg-white text-neutral-700
                     hover:bg-neutral-100 active:bg-neutral-200 transition" :aria-label="s.label" :title="s.label">
              <!-- Replace with real svg icons later -->
              <!-- <span class="text-xs font-semibold uppercase">{{ s.icon }}</span> -->
              <img :src="s.icon" alt="My icon" />
            </a>
          </div>
        </div>

        <!-- Columns -->
        <div class="md:col-span-8">
          <div class="grid gap-8 sm:grid-cols-3">
            <!-- Quick Links -->
            <div>
              <h3 class="text-sm font-semibold text-neutral-900">Quick Links</h3>
              <ul class="mt-4 space-y-2">
                <li v-for="l in links.quick" :key="l.label">
                  <RouterLink :to="l.to" class="text-sm text-neutral-600 hover:text-neutral-900 transition">
                    {{ l.label }}
                  </RouterLink>
                </li>
              </ul>
            </div>

            <!-- Explore -->
            <div>
              <h3 class="text-sm font-semibold text-neutral-900">Explore</h3>
              <ul class="mt-4 space-y-2">
                <li v-for="l in links.explore" :key="l.label">
                  <RouterLink :to="l.to" class="text-sm text-neutral-600 hover:text-neutral-900 transition">
                    {{ l.label }}
                  </RouterLink>
                </li>
              </ul>
            </div>

            <!-- Help -->
            <div>
              <h3 class="text-sm font-semibold text-neutral-900">Help</h3>
              <ul class="mt-4 space-y-2">
                <li v-for="l in links.help" :key="l.label">
                  <RouterLink :to="l.to" class="text-sm text-neutral-600 hover:text-neutral-900 transition">
                    {{ l.label }}
                  </RouterLink>
                </li>
              </ul>

              <!-- Support badge -->
              <div class="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                <div class="text-xs font-semibold text-neutral-900">Support</div>
                <div class="mt-1 text-sm text-neutral-600">
                  Email: <a class="underline underline-offset-2"
                    href="mailto:support@minishop.com">support@minishop.com</a>
                </div>
                <div class="text-sm text-neutral-600">
                  Hours: Mon–Sat, 9:00–18:00
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom bar -->
    <div class="border-t border-neutral-200">
      <div class="mx-auto max-w-6xl px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="text-xs text-neutral-500">
          © {{ year }} Mini Shop. All rights reserved.
        </div>

        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <RouterLink to="/privacy" class="text-neutral-500 hover:text-neutral-900 transition">
            Privacy
          </RouterLink>
          <RouterLink to="/terms" class="text-neutral-500 hover:text-neutral-900 transition">
            Terms
          </RouterLink>
          <RouterLink to="/cookies" class="text-neutral-500 hover:text-neutral-900 transition">
            Cookies
          </RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>