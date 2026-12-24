<script setup>
import { t } from '../i18n'
import { useQuiz } from '../stores/quiz.store'
const store = useQuiz()
const add = (options) => store.quiz.questions.push({ text: '', options, correct: 0, seconds: 20 })
const move = (i, d) => { const q = store.quiz.questions; q.splice(i + d, 0, ...q.splice(i, 1)) }
const valid = () => store.quiz.questions.length && store.quiz.questions.every((q) => q.text.trim() && q.options.every((o) => o.trim()) && q.seconds >= 5)
</script>
<template>
  <div class="grid gap-4">
    <input v-model="store.quiz.title" class="field text-xl font-bold" :aria-label="t('عنوان المسابقة', 'Quiz title')">
    <fieldset v-for="(q, i) in store.quiz.questions" :key="i" class="card grid gap-3">
      <input v-model="q.text" class="field" :placeholder="t('نص السؤال', 'Question text')">
      <label v-for="(_, j) in q.options" :key="j" class="flex gap-2 items-center">
        <input type="radio" :name="'q' + i" :checked="q.correct === j" @change="q.correct = j" :aria-label="t('الإجابة الصحيحة', 'Correct answer')">
        <input v-model="q.options[j]" class="field" :placeholder="t('اختيار', 'Option') + ' ' + (j + 1)">
      </label>
      <div class="flex flex-wrap gap-2 items-center">
        {{ t('الثواني', 'Seconds') }}<input v-model.number="q.seconds" type="number" min="5" max="120" class="field !w-24">
        <button class="btn ghost" :disabled="!i" @click="move(i, -1)">↑</button>
        <button class="btn ghost" :disabled="i === store.quiz.questions.length - 1" @click="move(i, 1)">↓</button>
        <button class="btn ghost" @click="store.quiz.questions.splice(i, 1)">{{ t('حذف', 'Delete') }}</button>
      </div>
    </fieldset>
    <div class="flex flex-wrap gap-2">
      <button class="btn ghost" @click="add(['', '', '', ''])">{{ t('سؤال اختيارات', 'Add multiple choice') }}</button>
      <button class="btn ghost" @click="add([t('صح', 'True'), t('خطأ', 'False')])">{{ t('سؤال صح أو خطأ', 'Add true or false') }}</button>
      <RouterLink v-if="valid()" to="/host" class="btn">{{ t('استضف المسابقة', 'Host this quiz') }}</RouterLink>
      <p v-else class="err self-center">{{ t('أكمل كل الأسئلة والاختيارات (5 ثوانٍ على الأقل)', 'Fill every question and option (at least 5 seconds)') }}</p>
    </div>
  </div>
</template>
