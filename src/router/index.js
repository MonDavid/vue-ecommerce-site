import { createRouter, createWebHistory } from 'vue-router'

import HomePage from '../pages/HomePage.vue'
import ProductsPage from '@/pages/product/ProductsPage.vue'
import OrderPage from '@/pages/order/OrderPage.vue'
import FavoritePage from '@/pages/favorite/FavoritePage.vue'
import CartPage from '@/pages/cart/CartPage.vue'
import AccountPage from '@/pages/account/AccountPage.vue'
import PaymentPage from '@/pages/payment/PaymentPage.vue'
import ProductDetailPage from '@/pages/product/[id]/ProductDetailPage.vue'
import PaymentSuccessPage from '@/pages/payment/success/PaymentSuccessPage.vue'
import LoginPage from '@/pages/auth/LoginPage.vue'
import RegisterPage from '@/pages/auth/RegisterPage.vue'
import { api } from '@/lib/api'

export const LAYOUTS = {
  default: "default",
  auth: "auth",
}

const routes = [
  { path: '/', name: 'home', component: HomePage, meta: { layout: LAYOUTS.default } },
  { path: '/login', name: 'login', component: LoginPage, meta: { layout: LAYOUTS.auth } },
  { path: '/register', name: 'register', component: RegisterPage, meta: { layout: LAYOUTS.auth } },
  { path: '/account', name: 'account', component: AccountPage, meta: { layout: LAYOUTS.default } },
  { path: '/cart', name: 'cart', component: CartPage, meta: { layout: LAYOUTS.default } },
  { path: '/favorite', name: 'favorite', component: FavoritePage, meta: { layout: LAYOUTS.default } },
  { path: '/order', name: 'order', component: OrderPage, meta: { layout: LAYOUTS.default } },
  {
    path: '/payment', name: 'payment', component: PaymentPage, meta: { layout: LAYOUTS.default }, children: [{
      // payment will be rendered inside payment's <router-view>
      // when /payment/:id is matched
      path: '/success',
      component: PaymentSuccessPage,
    },]
  },
  {
    path: '/products', name: 'products', component: ProductsPage, meta: { layout: LAYOUTS.default },
    children: [
      {
        // Proudct will be rendered inside Proudct's <router-view>
        // when /product/:id is matched
        path: '/:id',
        component: ProductDetailPage,
      },
    ]
  },

]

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
  const publicPages = ["/login", "/register"];
  const authRequired = !publicPages.includes(to.path);

  if (!authRequired) return true;

  try {
    await api.get("/api/user"); // Breeze auth check
    return true;
  } catch {
    return "/login";
  }
});

export default router;