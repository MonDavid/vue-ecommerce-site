<template>
  <div class="border rounded bg-white p-3 hover:scale-105 transition">
    <router-link :to="`/products/${product.id}`" class="block">
      <img :src="image" class="h-32 w-full object-cover" alt="" />
      <h2 class="mt-2 text-sm font-medium line-clamp-2">{{ product.name || product.title }}</h2>
      <div class="mt-1 text-xs text-gray-500">{{ product.sku }}</div>
      <div class="mt-2 font-semibold">{{ price }}</div>
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ product: { type: Object, required: true } })

const image = computed(() => props.product?.image_url || props.product?.thumbnail || props.product?.images?.[0]?.url || '/banner.jpg')
const price = computed(() => {
  const p = props.product?.price ?? props.product?.min_price ?? null
  return p != null ? `$${p}` : ''
})
</script>
