import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
const sample = { title: 'مسابقة الكتاب المقدس', questions: [
  { text: 'من الذي بنى الفلك؟', options: ['نوح', 'موسى', 'إبراهيم', 'داود'], correct: 0, seconds: 20 },
  { text: 'وُلد السيد المسيح في بيت لحم', options: ['صح', 'خطأ'], correct: 0, seconds: 15 },
  { text: 'أكمل: «الرب راعيّ فلا ...»', options: ['يعوزني شيء', 'أخاف', 'أتزعزع', 'أنام'], correct: 0, seconds: 20 }
] }
export const useQuiz = defineStore('quiz', () => {
  let saved
  try { saved = JSON.parse(localStorage.getItem('quiz')) } catch { /* start from sample */ }
  const quiz = ref(saved || sample)
  watch(quiz, (v) => localStorage.setItem('quiz', JSON.stringify(v)), { deep: true })
  return { quiz }
})
