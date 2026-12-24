<script setup>
import Logo from './components/Logo.vue'
import { lang, t } from './i18n'
import { connection } from './services/socket'
</script>
<template>
  <header class="flex flex-wrap items-center justify-between gap-2 p-4 max-w-5xl mx-auto">
    <RouterLink to="/" class="flex items-center gap-2 text-base sm:text-xl font-black min-w-0"><Logo class="h-10 w-auto" />{{ t('كاهوت دير القديسين بالطود', 'Dair El-Qiddiseen Quiz') }}</RouterLink>
    <span v-if="connection !== 'online'" class="err" role="status">{{ connection === 'demo' ? t('وضع تجريبي', 'Demo mode') : t('غير متصل', 'Offline') }}</span>
    <button class="btn ghost" @click="lang = lang === 'ar' ? 'en' : 'ar'">{{ t('English', 'عربي') }}</button>
  </header>
  <main class="max-w-5xl mx-auto p-4"><RouterView /></main>
</template>
