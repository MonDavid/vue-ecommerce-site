<script setup>
import { computed } from "vue"
import { useRoute } from "vue-router"

import DefaultLayout from "./layouts/DefaultLayout.vue"
import AuthLayout from "./layouts/AuthLayout.vue"

const route = useRoute()

const layout = computed(() => route.meta.layout || "default")

const layoutComponent = computed(() => {
  if (layout.value === "auth") return AuthLayout
  return DefaultLayout
})
</script>

<template>
  <component :is="layoutComponent">
    <div class="min-h-screen flex flex-col">
      <RouterView />
    </div>
  </component>
</template>