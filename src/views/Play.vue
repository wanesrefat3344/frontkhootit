<script setup>
import { ref, computed, watch } from 'vue'
import Logo from '../components/Logo.vue'
import { useRoute } from 'vue-router'
import { t } from '../i18n'
import { useGame } from '../stores/game.store'
const game = useGame()
const id = sessionStorage.getItem('pid') || crypto.randomUUID()
sessionStorage.setItem('pid', id)
const pin = ref(useRoute().query.pin || ''), name = ref(''), avatar = ref('🕊️'), busy = ref(false), error = ref(''), joined = ref(false)
const me = computed(() => game.players.find((p) => p.id === game.me))
const messages = { notfound: ['لم نجد مسابقة بهذا الرمز', 'No game found with that PIN'], slow: ['محاولات كثيرة، انتظر دقيقة', 'Too many attempts. Wait a minute'], name: ['الاسم مستخدم', 'That name is taken'], started: ['المسابقة بدأت بالفعل', 'The game already started'], full: ['المسابقة مكتملة', 'The game is full'], timeout: ['لا يوجد رد. تأكد من الرمز ومن الإنترنت', 'No response. Check the PIN and your connection'] }
const fromLink = !!pin.value
const before = ref(null)
watch(() => [game.phase, game.question?.index], () => { if (game.phase === 'question') before.value = me.value?.score ?? null }, { immediate: true })
const rank = computed(() => game.ranked.findIndex((p) => p.id === game.me) + 1)
async function join() {
  if (busy.value) return
  if (!/^\d{6}$/.test(pin.value) || !name.value.trim()) return (error.value = t('أدخل رمزًا من 6 أرقام واسمك', 'Enter a 6-digit PIN and your name'))
  busy.value = true; error.value = ''
  try { await game.join({ pin: pin.value, id, name: name.value.trim(), avatar: avatar.value }); joined.value = true }
  catch (e) { error.value = t(...(messages[e.message] || ['تعذر الانضمام', 'Could not join'])) }
  busy.value = false
}
</script>
<template>
  <form v-if="!joined" class="card max-w-md mx-auto grid gap-4 text-center" @submit.prevent="join">
    <Logo class="h-20 w-auto mx-auto" />
    <h1 class="text-2xl font-black">{{ t('أهلًا بيك! جاهز للمسابقة؟', 'Welcome! Ready to play?') }}</h1>
    <p>{{ fromLink ? t('تم إدخال الرمز من رابط الدعوة. اكتب اسمك واضغط انضم.', 'PIN filled from your invite link. Add your name and join.') : t('اكتب رمز المسابقة، أو امسح كود QR من شاشة المضيف بكاميرا الموبايل.', 'Type the PIN, or scan the QR code on the host screen.') }}</p>
    <input v-model.trim="pin" class="field text-center text-4xl font-black tracking-widest" inputmode="numeric" maxlength="6" dir="ltr" placeholder="000000" aria-label="PIN">
    <input v-model="name" class="field text-center" maxlength="20" :placeholder="t('اسمك', 'Your nickname')">
    <div class="grid grid-cols-6 gap-1"><button v-for="a in ['🕊️', '🐑', '🦁', '⭐', '🐟', '🌿']" :key="a" type="button" class="text-2xl min-h-12 rounded-xl cursor-pointer" :class="avatar === a ? 'chosen' : 'bg-slate-100'" :aria-pressed="avatar === a" @click="avatar = a">{{ a }}</button></div>
    <button class="btn" :disabled="busy">{{ busy ? t('جارٍ الانضمام…', 'Joining…') : t('انضم', 'Join') }}</button>
    <p v-if="error" role="alert" class="err text-center">{{ error }}</p>
  </form>
  <section v-else class="max-w-md mx-auto text-center grid gap-4">
    <p v-if="!me">{{ t('أزالك المضيف من المسابقة', 'The host removed you') }}</p>
    <div v-else-if="game.phase === 'lobby'" class="hero"><p class="success" aria-hidden="true">✓</p><p class="text-6xl">{{ avatar }}</p><h1 class="text-2xl font-black">{{ name }}</h1><p>{{ t('أنت معنا! في انتظار انضمام باقي المتسابقين…', 'You are in! Waiting for the others…') }}</p></div>
    <template v-else-if="game.phase === 'question'">
      <div class="timer" :style="{ '--p': (game.question.seconds ? game.remaining / game.question.seconds * 100 : 100) + '%' }">{{ game.remaining }}</div>
      <h1 class="text-2xl font-bold">{{ game.question.text }}</h1>
      <div class="answers"><button v-for="(o, i) in game.question.options" :key="i" class="ans" :class="['a' + i, game.answered !== null && game.answered !== i && 'opacity-30', game.answered === i && 'picked']" :disabled="game.answered !== null || game.question.paused" @click="game.answer(id, i)">{{ o }}</button></div>
      <p v-if="game.answered !== null">{{ t('وصلت إجابتك، انتظر الباقين', 'Answer sent. Waiting for the others') }}</p>
      <p v-if="game.question.paused">{{ t('متوقف مؤقتًا', 'Paused') }}</p>
    </template>
    <div v-else :key="game.phase" class="hero pop">
      <h1 v-if="game.phase === 'reveal'" class="text-3xl font-black" :class="game.answered === game.correct ? 'good' : 'bad'">{{ game.answered === null || game.answered === -1 ? t('انتهى السؤال', 'Question over') : game.answered === game.correct ? t('إجابة صحيحة', 'Correct') : t('إجابة خاطئة', 'Not this time') }}</h1>
      <h1 v-else class="text-3xl font-black">{{ t('انتهت المسابقة', 'Game over') }}</h1>
      <p class="text-5xl font-black my-3">{{ me.score }}</p>
      <p v-if="game.phase === 'reveal' && before !== null" class="font-black">+{{ me.score - before }} {{ t('نقطة', 'points') }}</p>
      <p>{{ t('ترتيبك', 'Your rank') }}: {{ rank }} / {{ game.players.length }}</p>
    </div>
    <p v-if="game.error" role="alert" class="err">{{ game.error }}</p>
  </section>
</template>
