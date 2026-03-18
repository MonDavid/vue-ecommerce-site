<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue"
import { RouterLink } from "vue-router"
import { useI18n } from "vue-i18n"

// Assets
import accountIcon from "@/assets/icons/account.svg"
import orderIcon from "@/assets/icons/order.svg"
import cartFillIcon from "@/assets/icons/cart_fill.svg"
import favoriteIcon from "@/assets/icons/favorite.svg"
import menuIcon from "@/assets/icons/mega-menu.svg"
import appLogo from "@/assets/icons/app_logo.png"

// active class
const desktopLinkClass = (isActive) =>
  [
    "relative px-2 py-1 text-sm font-medium transition",
    isActive
      ? "text-blue-600"
      : "text-neutral-600 hover:text-neutral-900",
  ].join(" ")

const desktopIndicatorClass = (isActive) =>
  [
    "absolute left-0 right-0 -bottom-2 h-[2px] rounded-full transition",
    isActive ? "bg-blue-600" : "bg-transparent",
  ].join(" ")

const props = defineProps({
  cartCount: { type: Number, default: 0 },
})

const { t, locale } = useI18n()

const LOCALES = [
  { key: "en", label: "EN", flag: new URL("@/assets/flags/en.webp", import.meta.url).href },
  { key: "km", label: "KH", flag: new URL("@/assets/flags/km.png", import.meta.url).href },
  { key: "ko", label: "KO", flag: new URL("@/assets/flags/kr.png", import.meta.url).href },
]

const drawerOpen = ref(false)
const langOpen = ref(false)
const langWrapRef = ref(null)

const currentLocale = computed(() => (locale.value || "en").toLowerCase())
const activeLocale = computed(() => LOCALES.find(l => l.key === currentLocale.value) || LOCALES[0])

const badgeCount = computed(() => Number(props.cartCount || 0))
const showBadge = computed(() => badgeCount.value > 0)

function toggleDrawer() {
  drawerOpen.value = !drawerOpen.value
}
function closeDrawer() {
  drawerOpen.value = false
}
function toggleLang() {
  langOpen.value = !langOpen.value
}
function closeLang() {
  langOpen.value = false
}
function setLang(key) {
  locale.value = key
  closeLang()
}

function onDocClick(e) {
  if (!langOpen.value) return
  if (!langWrapRef.value) return
  if (!langWrapRef.value.contains(e.target)) closeLang()
}
function onKeydown(e) {
  if (e.key === "Escape") {
    closeLang()
    closeDrawer()
  }
}

onMounted(() => {
  document.addEventListener("click", onDocClick)
  document.addEventListener("keydown", onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocClick)
  document.removeEventListener("keydown", onKeydown)
})

watch(drawerOpen, (open) => {
  document.body.style.overflow = open ? "hidden" : ""
})
</script>

<template>
  <header class="bg-white border-b border-neutral-200">
    <div class="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between gap-3">
      <!-- Brand -->
      <RouterLink to="/" class="flex items-center gap-2">
        <img :src="appLogo" alt="Mini Shop" class="h-9 w-9 rounded-lg border border-neutral-200" />
        <span class="text-[15px] md:text-base font-semibold tracking-tight text-neutral-900">
          Mini Shop
        </span>
      </RouterLink>

      <!-- Desktop -->
      <nav class="hidden md:flex items-center gap-5">
        <!-- Language -->
        <div ref="langWrapRef" class="relative">
          <button type="button" class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-neutral-200 bg-white
                   text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition
                   focus:outline-none focus:ring-2 focus:ring-neutral-300" :aria-expanded="langOpen ? 'true' : 'false'"
            aria-haspopup="listbox" @click.stop="toggleLang">
            <img :src="activeLocale.flag" alt="" class="h-5 w-5 rounded-full border border-neutral-200" />
            <span class="text-sm font-medium">{{ activeLocale.label }}</span>
            <span class="text-neutral-500 text-xs">▾</span>
          </button>

          <ul v-show="langOpen" class="absolute right-0 mt-2 min-w-32 rounded-2xl border border-neutral-200 bg-white p-1
                   shadow-none" role="listbox">
            <li v-for="l in LOCALES" :key="l.key" class="flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl cursor-pointer
                     hover:bg-neutral-100 active:bg-neutral-200" role="option" :aria-selected="currentLocale === l.key"
              @click="setLang(l.key)">
              <div class="flex items-center gap-2">
                <img :src="l.flag" alt="" class="h-5 w-5 rounded-full border border-neutral-200" />
                <span class="text-sm text-neutral-800">{{ l.label }}</span>
              </div>
              <span v-if="currentLocale === l.key" class="text-xs text-neutral-500">✓</span>
            </li>
          </ul>
        </div>

        <!-- Desktop Links: text only + active color -->
        <RouterLink to="/" custom v-slot="{ href, navigate, isExactActive }">
          <a :href="href" @click="navigate" :class="desktopLinkClass(isExactActive)">
            Home
            <span :class="desktopIndicatorClass(isExactActive)" />
          </a>
        </RouterLink>

        <RouterLink to="/favorites" custom v-slot="{ href, navigate, isActive }">
          <a :href="href" @click="navigate" :class="desktopLinkClass(isActive)">
            {{ t("my_items") }}
            <span :class="desktopIndicatorClass(isActive)" />
          </a>
        </RouterLink>

        <RouterLink to="/cart" custom v-slot="{ href, navigate, isActive }">
          <a :href="href" @click="navigate" :class="desktopLinkClass(isActive)" class="inline-flex items-center gap-2">
            {{ t("cart") }}
            <span v-if="showBadge"
              class="ml-1 text-[11px] leading-none px-1.5 py-1 rounded-full bg-neutral-900 text-white">
              {{ badgeCount }}
            </span>
            <span :class="desktopIndicatorClass(isActive)" />
          </a>
        </RouterLink>

        <RouterLink to="/orders" custom v-slot="{ href, navigate, isActive }">
          <a :href="href" @click="navigate" :class="desktopLinkClass(isActive)">
            {{ t("order") }}
            <span :class="desktopIndicatorClass(isActive)" />
          </a>
        </RouterLink>

        <RouterLink to="/account" custom v-slot="{ href, navigate, isActive }">
          <a :href="href" @click="navigate" :class="desktopLinkClass(isActive)">
            {{ t("account") }}
            <span :class="desktopIndicatorClass(isActive)" />
          </a>
        </RouterLink>
      </nav>

      <!-- Mobile button -->
      <button type="button" class="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl
               border border-neutral-200 bg-white hover:bg-neutral-100 active:bg-neutral-200 transition
               focus:outline-none focus:ring-2 focus:ring-neutral-300" @click="toggleDrawer"
        :aria-expanded="drawerOpen ? 'true' : 'false'" aria-label="Open menu">
        <img :src="menuIcon" class="h-5 w-5" alt="" />
      </button>
    </div>

    <!-- Mobile drawer -->
    <Teleport to="body">
      <div v-if="drawerOpen" class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-black/40" @click="closeDrawer" />
        <aside class="absolute right-0 top-0 h-full w-[18rem] bg-white border-l border-neutral-200">
          <div class="h-14 px-4 flex items-center justify-between border-b border-neutral-200">
            <RouterLink to="/" class="flex items-center gap-2" @click="closeDrawer">
              <img :src="appLogo" alt="Mini Shop" class="h-8 w-8 rounded-lg border border-neutral-200" />
              <span class="font-semibold text-neutral-900">Mini Shop</span>
            </RouterLink>

            <button type="button" class="inline-flex items-center justify-center h-10 w-10 rounded-xl
                     border border-neutral-200 bg-white hover:bg-neutral-100 active:bg-neutral-200 transition"
              @click="closeDrawer" aria-label="Close menu">
              ✕
            </button>
          </div>

          <div class="p-4 space-y-3">
            <!-- Language (same state) -->
            <div ref="langWrapRef" class="relative">
              <button type="button" class="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-2xl
                       border border-neutral-200 bg-white hover:bg-neutral-100 active:bg-neutral-200 transition"
                @click.stop="toggleLang" :aria-expanded="langOpen ? 'true' : 'false'">
                <span class="inline-flex items-center gap-2">
                  <img :src="activeLocale.flag" alt="" class="h-5 w-5 rounded-full border border-neutral-200" />
                  <span class="text-sm font-medium text-neutral-800">{{ activeLocale.label }}</span>
                </span>
                <span class="text-neutral-500 text-xs">▾</span>
              </button>

              <ul v-show="langOpen"
                class="absolute left-0 right-0 mt-2 rounded-2xl border border-neutral-200 bg-white p-1" role="listbox">
                <li v-for="l in LOCALES" :key="l.key" class="flex items-center justify-between gap-3 px-3 py-2 rounded-xl cursor-pointer
                         hover:bg-neutral-100 active:bg-neutral-200" @click="setLang(l.key)">
                  <span class="inline-flex items-center gap-2">
                    <img :src="l.flag" alt="" class="h-5 w-5 rounded-full border border-neutral-200" />
                    <span class="text-sm text-neutral-800">{{ l.label }}</span>
                  </span>
                  <span v-if="currentLocale === l.key" class="text-xs text-neutral-500">✓</span>
                </li>
              </ul>
            </div>

            <RouterLink to="/favorites" class="flex items-center gap-3 px-3 py-2 rounded-2xl border border-neutral-200 bg-white
         hover:bg-neutral-100 active:bg-neutral-200 transition text-neutral-900" @click="closeDrawer">
              <img :src="favoriteIcon" class="h-5 w-5" alt="" />
              <span>{{ t("my_items") }}</span>
            </RouterLink>

            <RouterLink to="/cart" class="flex items-center gap-3 px-3 py-2 rounded-2xl border border-neutral-200 bg-white
         hover:bg-neutral-100 active:bg-neutral-200 transition text-neutral-900" @click="closeDrawer">
              <span class="relative">
                <img :src="cartFillIcon" class="h-5 w-5" alt="" />
                <span v-if="showBadge" class="absolute -top-2 -right-2 text-[11px] leading-none px-1.5 py-1 rounded-full
                         bg-neutral-900 text-white border border-white">
                  {{ badgeCount }}
                </span>
              </span>
              <span>{{ t("cart") }}</span>
            </RouterLink>

            <RouterLink to="/orders" class="flex items-center gap-3 px-3 py-2 rounded-2xl border border-neutral-200 bg-white
         hover:bg-neutral-100 active:bg-neutral-200 transition text-neutral-900" @click="closeDrawer">
              <img :src="orderIcon" class="h-5 w-5" alt="" />
              <span>{{ t("order") }}</span>
            </RouterLink>

            <RouterLink to="/account" class="flex items-center gap-3 px-3 py-2 rounded-2xl border border-neutral-200 bg-white
         hover:bg-neutral-100 active:bg-neutral-200 transition text-neutral-900" @click="closeDrawer">
              <img :src="accountIcon" class="h-5 w-5" alt="" />
              <span>{{ t("account") }}</span>
            </RouterLink>
          </div>
        </aside>
      </div>
    </Teleport>
  </header>
</template>
