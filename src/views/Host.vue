<script setup>
import { t } from '../i18n'
import { ref } from 'vue'
import QrCard from '../components/QrCard.vue'
import { DEMO, send } from '../services/socket'
import { hostDemo } from '../mock/server'
import { useGame } from '../stores/game.store'
import { useQuiz } from '../stores/quiz.store'
const game = useGame(), { quiz } = useQuiz()
if (DEMO) game.open(hostDemo(JSON.parse(JSON.stringify(quiz))))
const ready = ref(DEMO), email = ref(''), password = ref('')
async function create() {
  try {
    const res = await fetch(`${import.meta.env.VITE_SOCKET_URL}/api/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value, password: password.value }) })
    const body = await res.json()
    if (!body.success) throw new Error(body.message)
    const token = body.data.accessToken
    sessionStorage.setItem('token', token)
    game.open((await send('game:create', { token, quiz })).pin)
    ready.value = true
  } catch (e) { game.error = e.message }
}
const joinUrl = () => `${location.origin}/join?pin=${game.pin}`
const colors = ['a0', 'a1', 'a2', 'a3']
const end = () => confirm(t('إنهاء المسابقة؟', 'End the game?')) && game.act('game:end')
const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
const asked = () => (game.question ? game.question.index + 1 : 0)
const pct = (p) => (asked() ? Math.round((p.right / asked()) * 100) : 0)
const average = () => (game.players.length ? Math.round(game.players.reduce((a, p) => a + pct(p), 0) / game.players.length) : 0)
</script>
<template>
  <form v-if="!ready" class="card max-w-sm mx-auto grid gap-4" @submit.prevent="create">
    <input v-model="email" type="email" required class="field" :placeholder="t('البريد الإلكتروني', 'Email')">
    <input v-model="password" type="password" required class="field" :placeholder="t('كلمة المرور', 'Password')">
    <button class="btn">{{ t('دخول واستضافة', 'Sign in and host') }}</button>
  </form>
  <section v-else-if="game.phase === 'lobby'" class="stage">
    <button class="btn ghost justify-self-end" @click="full">⛶ {{ t('ملء الشاشة', 'Full screen') }}</button>
    <div class="lobby">
      <QrCard :url="joinUrl()" />
      <div class="hero grid gap-3 content-center">
        <h1 class="text-xl sm:text-3xl font-black">{{ t('أو ادخل على صفحة الانضمام واكتب رمز المسابقة', 'Or open the join page and type the PIN') }}</h1>
        <p><span class="pin" dir="ltr">{{ game.pin }}</span></p>
        <p>{{ quiz.title }}</p>
      </div>
    </div>
    <p class="text-2xl font-black" aria-live="polite">{{ t('المشاركون', 'Players') }}: {{ game.players.length }}</p>
    <p v-if="!game.players.length" class="animate-pulse">{{ t('في انتظار انضمام المتسابقين…', 'Waiting for the first player…') }}</p>
    <TransitionGroup tag="div" name="list" class="flex flex-wrap gap-3 justify-center">
      <button v-for="p in game.players" :key="p.id" class="player cursor-pointer text-xl" :title="t('إزالة', 'Remove')" @click="game.act('game:leave', { id: p.id })">{{ p.avatar }} {{ p.name }} ✕</button>
    </TransitionGroup>
    <button class="btn text-2xl justify-self-center !px-12" :disabled="!game.players.length" @click="game.act('game:start')">{{ t('ابدأ المسابقة', 'Start game') }}</button>
  </section>
  <section v-else-if="game.phase !== 'ended'" :key="game.question.index" class="stage">
    <div class="flex items-center justify-between gap-3 font-black text-lg">
      <span>{{ t('سؤال', 'Question') }} {{ game.question.index + 1 }} / {{ game.question.total }}</span>
      <div class="timer" role="timer" :style="{ '--p': (game.remaining / game.question.seconds) * 100 + '%' }">{{ game.remaining }}</div>
      <span>{{ t('الإجابات', 'Answers') }} {{ game.counts.reduce((x, y) => x + y, 0) }} / {{ game.players.length }}</span>
    </div>
    <div class="bar"><i :style="{ width: ((game.question.index + 1) / game.question.total) * 100 + '%' }" /></div>
    <h1 class="q">{{ game.question.text }}</h1>
    <div class="answers">
      <div v-for="(o, i) in game.question.options" :key="i" class="ans" :class="[colors[i], game.phase === 'reveal' && (i === game.correct ? 'correct' : 'opacity-30')]">{{ o }} <span v-if="game.phase === 'reveal'">{{ game.counts[i] || 0 }}</span></div>
    </div>
    <TransitionGroup v-if="game.phase === 'reveal'" tag="ol" name="list"><li v-for="(p, i) in game.ranked.slice(0, 5)" :key="p.id" class="row text-xl" :style="{ animationDelay: i * 0.12 + 's' }"><span>{{ i + 1 }}. {{ p.avatar }} {{ p.name }}</span><span>{{ p.score }}</span></li></TransitionGroup>
    <div class="flex flex-wrap gap-3 justify-center">
      <button v-if="game.phase === 'reveal'" class="btn" @click="game.act('game:next-question')">{{ t('التالي', 'Next') }}</button>
      <button v-else class="btn" @click="game.act(game.question.paused ? 'game:resume' : 'game:pause')">{{ game.question.paused ? t('استئناف', 'Resume') : t('إيقاف مؤقت', 'Pause') }}</button>
      <button class="btn ghost" @click="full">⛶ {{ t('ملء الشاشة', 'Full screen') }}</button>
      <button class="btn ghost" @click="end">{{ t('إنهاء', 'End game') }}</button>
    </div>
  </section>
  <section v-else class="stage">
    <div class="confetti" aria-hidden="true"><i v-for="n in 40" :key="n" :style="{ left: ((n * 37) % 100) + '%', animationDelay: (n % 10) * 0.2 + 's', background: ['#ffc94a', '#ff6b57', '#7c4dff', '#34d399'][n % 4] }" /></div>
    <h1 class="text-4xl sm:text-6xl font-black">{{ game.ranked[0] ? t('مبروك يا ', 'Congratulations, ') + game.ranked[0].name : t('انتهت المسابقة', 'Game over') }}</h1>
    <div class="flex items-end justify-center gap-3" dir="ltr">
      <div v-for="n in [1, 0, 2].filter((i) => game.ranked[i])" :key="n" class="podium flex-1 min-w-0 max-w-56 !px-2" :class="n === 0 && 'first'" :style="{ minHeight: 320 - n * 55 + 'px', animationDelay: (2 - n) * 0.4 + 's' }" dir="auto">
        <p class="text-5xl">{{ game.ranked[n].avatar }}</p><p class="text-4xl">{{ ['🥇', '🥈', '🥉'][n] }}</p><p class="font-black text-xl">{{ game.ranked[n].name }}</p><p class="text-2xl font-black">{{ game.ranked[n].score }}</p>
      </div>
    </div>
    <p class="card text-xl font-black">{{ t('المشاركون', 'Players') }}: {{ game.players.length }}، {{ t('الأسئلة', 'Questions') }}: {{ asked() }}، {{ t('متوسط الدقة', 'Average accuracy') }}: {{ average() }}%</p>
    <ol class="text-start"><li v-for="(p, i) in game.ranked" :key="p.id" class="row flex-wrap"><span>{{ i + 1 }}. {{ p.avatar }} {{ p.name }}</span><span>{{ p.score }}</span><span class="text-sm">{{ t('صحيحة', 'Correct') }} {{ p.right }}، {{ t('خطأ أو بدون إجابة', 'Wrong or missed') }} {{ asked() - p.right }}، {{ pct(p) }}%</span></li></ol>
    <RouterLink to="/" class="btn justify-self-center">{{ t('العودة للرئيسية', 'Back to home') }}</RouterLink>
  </section>
  <p v-if="game.error" role="alert" class="err text-center">{{ game.error }}</p>
</template>
