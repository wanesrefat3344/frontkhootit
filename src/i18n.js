import { ref, watchEffect } from 'vue'
export const lang = ref(localStorage.getItem('lang') || 'ar')
watchEffect(() => {
  document.documentElement.lang = lang.value
  document.documentElement.dir = lang.value === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem('lang', lang.value)
})
export const t = (ar, en) => (lang.value === 'ar' ? ar : en)
