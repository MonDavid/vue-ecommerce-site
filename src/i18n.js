import { createI18n } from 'vue-i18n'

const messages = {
  en: {
    "my_items": "My Items",
    "cart": "Cart",
    "order": "Order",
    "account": "Account",
  },
  km: {
    "my_items": "ទំនិញរបស់ខ្ញុំ",
    "cart": " ទូទំនិញ",
    "order": "បញ្ជាទំនិញ",
    "account": "គណនី",
  },
  ko: {
    "my_items": "내 상품",
    "cart": "장바구니",
    "order": "주문",
    "account": "계정",
  },
}

export const i18n = createI18n({
  legacy: false, // Composition API mode
  locale: 'en',
  fallbackLocale: 'en',
  messages
})