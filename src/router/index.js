import { createRouter, createWebHistory } from 'vue-router'

import PaymentSuccessPage from '@/pages/payment/success/PaymentSuccessPage.vue'
import { useAuthStore } from '@/stores/auth'

export const LAYOUTS = {
  default: "default",
  auth: "auth",
}

const routes = [
  { path: "/", component: () => import("@/pages/HomePage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/login", component: () => import("@/pages/auth/LoginPage.vue"), meta: { layout: LAYOUTS.auth } },
  { path: "/register", component: () => import("@/pages/auth/RegisterPage.vue"), meta: { layout: LAYOUTS.auth } },
  { path: '/account', name: 'account', component: () => import("@/pages/account/AccountPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: '/cart', name: 'cart', component: () => import("@/pages/cart/CartPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/products", component: () => import("@/pages/product/ProductsPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/products/:slug", component: () => import("@/pages/product/[id]/ProductDetailPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/favorites", component: () => import("@/pages/favorite/FavoritePage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/orders", component: () => import("@/pages/order/OrderPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/payment", component: () => import("@/pages/payment/PaymentPage.vue"), meta: { layout: LAYOUTS.default } },
  { path: "/payment/success", component: () => import("@/pages/payment/success/PaymentSuccessPage.vue"), meta: { layout: LAYOUTS.default } },
  // { path: "/orders/:id", component: () => import("@/pages/OrderDetailPage.vue"), meta: { auth: true } },
  // { path: "/profile", component: () => import("@/pages/ProfilePage.vue"), meta: { auth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 } }
})

/*
|--------------------------------------------------------------------------
| Auth Guard
|--------------------------------------------------------------------------
*/
router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!auth.user) {
    try {
      await auth.fetchUser();
    } catch {
      auth.user = null;
    }
  }

  if (to.meta.auth && !auth.isAuthenticated) {
    return "/login";
  }

  return true;
});


export default router;