<script setup>
import Logo from '../components/Logo.vue'
import { t } from '../i18n'
</script>
<template>
  <section class="hero max-w-xl mx-auto">
    <Logo class="h-32 w-auto mx-auto mb-4" />
    <h1 class="text-3xl sm:text-5xl font-black leading-snug mb-3">{{ t('كاهوت دير القديسين بالطود', 'Dair El-Qiddiseen Bel-Tod Quiz') }}</h1>
    <p class="mb-6 text-lg">{{ t('مسابقات حية لشباب الكنيسة ومدارس الأحد. ادخل بالرمز وجاوب من موبايلك.', 'Live quizzes for church youth. Enter the PIN and answer from your phone.') }}</p>
    <div class="grid gap-4">
      <RouterLink class="btn text-xl" to="/join">{{ t('انضم إلى مسابقة', 'Join a game') }}</RouterLink>
      <RouterLink class="btn ghost" to="/create">{{ t('أنشئ مسابقة', 'Create a quiz') }}</RouterLink>
    </div>
  </section>
</template>
