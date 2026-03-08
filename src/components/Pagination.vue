<template>
  <div class="flex justify-end mt-5 mr-5 gap-2" v-if="totalPages > 1">
    <button class="px-3 py-1 border rounded" :disabled="page<=1" @click="$emit('change', page-1)">Prev</button>
    <span class="px-3 py-1">{{ page }} / {{ totalPages }}</span>
    <button class="px-3 py-1 border rounded" :disabled="page>=totalPages" @click="$emit('change', page+1)">Next</button>
  </div>
</template>

<script setup>
defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true }
})
defineEmits(['change'])
</script>
