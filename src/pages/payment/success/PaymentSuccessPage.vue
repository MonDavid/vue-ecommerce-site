<script setup>
import { RouterLink } from "vue-router"

// Adjust path to your asset
import SuccessImg from "@/assets/icons/payment_success.jpg"
</script>

<template>
  <div class="min-h-[calc(100vh-56px)] bg-white">
    <div class="mx-auto max-w-3xl px-4 py-14">
      <div class="rounded-3xl border border-neutral-200 bg-white p-8 md:p-10 text-center">
        <!-- Icon/Image -->
        <div class="mx-auto h-20 w-20 rounded-3xl border border-neutral-200 bg-neutral-50 grid place-items-center overflow-hidden">
          <img :src="SuccessImg" alt="Payment success" class="h-full w-full object-cover" />
        </div>

        <!-- Title -->
        <h1 class="mt-6 text-2xl font-semibold tracking-tight text-neutral-900">
          Order placed successfully
        </h1>

        <!-- Subtitle -->
        <p class="mt-2 text-sm text-neutral-600">
          Thanks! Your payment is confirmed and we’re preparing your items.
        </p>

        <!-- Actions -->
        <div class="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <RouterLink
            to="/"
            class="inline-flex items-center justify-center rounded-2xl border border-neutral-900 bg-neutral-900
                   px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 active:bg-neutral-700 transition"
          >
            Go to Home
          </RouterLink>

          <RouterLink
            to="/orders"
            class="inline-flex items-center justify-center rounded-2xl border border-neutral-200 bg-white
                   px-5 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100 transition"
          >
            View Orders
          </RouterLink>
        </div>

        <!-- Small note -->
        <p class="mt-6 text-xs text-neutral-500">
          If you don’t see the order immediately, refresh in a few seconds.
        </p>
      </div>
    </div>
  </div>
</template>