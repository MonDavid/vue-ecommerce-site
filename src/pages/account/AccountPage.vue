<script setup>
import { onMounted, ref } from "vue"
import { RouterLink } from "vue-router"
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || ""

const loading = ref(true)
const user = ref(null)

async function fetchUser() {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/api/user`, { withCredentials: true })
    user.value = res.data?.data ?? res.data
  } catch (e) {
    user.value = null
  } finally {
    loading.value = false
  }
}

function logout() {
  // Replace with your real logout logic
  window.location.href = "/logout"
}

onMounted(fetchUser)
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10">

      <!-- Header -->
      <div class="flex items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">Profile</h1>
          <p class="mt-1 text-sm text-neutral-600">
            Manage your personal information
          </p>
        </div>

        <RouterLink
          to="/users/user-account-settings"
          class="inline-flex items-center rounded-2xl border border-neutral-900 bg-neutral-900
                 px-4 py-2 text-sm text-white hover:bg-neutral-800 active:bg-neutral-700 transition"
        >
          Edit Profile
        </RouterLink>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="mt-8 rounded-3xl border border-neutral-200 bg-neutral-50 p-8 animate-pulse">
        <div class="flex gap-6">
          <div class="h-24 w-24 rounded-full bg-neutral-200"></div>
          <div class="space-y-3 flex-1">
            <div class="h-5 w-40 bg-neutral-200 rounded"></div>
            <div class="h-4 w-64 bg-neutral-200 rounded"></div>
            <div class="h-4 w-52 bg-neutral-200 rounded"></div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div v-else-if="user" class="mt-8 grid gap-6 lg:grid-cols-12">

        <!-- Left: Profile Card -->
        <div class="lg:col-span-4">
          <div class="rounded-3xl border border-neutral-200 bg-white p-6 text-center">

            <!-- Avatar -->
            <div class="mx-auto mb-4 h-24 w-24 rounded-full overflow-hidden
                        border border-neutral-200 bg-neutral-50 grid place-items-center">
              <img
                v-if="user.profile_picture"
                :src="user.profile_picture"
                alt="profile"
                class="h-full w-full object-cover"
              />
              <span v-else class="text-2xl font-semibold text-neutral-500">
                {{ user.name?.charAt(0) }}
              </span>
            </div>

            <h2 class="text-lg font-semibold text-neutral-900">
              {{ user.name }}
            </h2>

            <p class="mt-1 text-sm text-neutral-600">
              {{ user.email }}
            </p>

            <div class="mt-6 space-y-2 text-sm text-neutral-600">
              <div v-if="user.phone">📞 {{ user.phone }}</div>
              <div v-if="user.gender">👤 {{ user.gender }}</div>
              <div>📍 {{ user.location || "Not specified" }}</div>
            </div>

            <button
              @click="logout"
              class="mt-6 w-full rounded-2xl border border-red-500 bg-white
                     px-4 py-2 text-sm font-medium text-red-600
                     hover:bg-red-50 active:bg-red-100 transition"
            >
              Logout
            </button>
          </div>
        </div>

        <!-- Right: Details -->
        <div class="lg:col-span-8">
          <div class="rounded-3xl border border-neutral-200 bg-white p-6">

            <h3 class="text-base font-semibold text-neutral-900">
              Account Information
            </h3>

            <div class="mt-6 grid gap-6 sm:grid-cols-2">

              <div>
                <label class="text-xs text-neutral-500">Full Name</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.name }}
                </div>
              </div>

              <div>
                <label class="text-xs text-neutral-500">Email</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.email }}
                </div>
              </div>

              <div>
                <label class="text-xs text-neutral-500">Phone</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.phone || "Not provided" }}
                </div>
              </div>

              <div>
                <label class="text-xs text-neutral-500">Gender</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.gender || "Not specified" }}
                </div>
              </div>

              <div>
                <label class="text-xs text-neutral-500">Date of Birth</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.birthdate || "Not specified" }}
                </div>
              </div>

              <div>
                <label class="text-xs text-neutral-500">Location</label>
                <div class="mt-1 text-sm font-medium text-neutral-900">
                  {{ user.location || "Not specified" }}
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>

      <!-- Fallback -->
      <div v-else class="mt-8 rounded-3xl border border-neutral-200 bg-white p-8 text-center">
        <div class="text-sm font-semibold text-neutral-900">
          Unable to load profile
        </div>
      </div>

    </div>
  </div>
</template>