import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { on, send, setRoom } from '../services/socket'

export const useGame = defineStore('game', () => {
  const pin = ref(''), phase = ref('idle'), players = ref([]), question = ref(null), counts = ref([])
  const correct = ref(null), remaining = ref(0), answered = ref(null), error = ref('')
  const ranked = computed(() => [...players.value].sort((a, b) => b.score - a.score))
  const me = ref('')
  let tick, rejoin

  function showQuestion(q) {
    if (question.value?.index !== q.index || phase.value !== 'question') { counts.value = []; answered.value = null; correct.value = null }
    question.value = q; phase.value = 'question'
    clearInterval(tick)
    const endsAt = Date.now() + q.remaining
    const update = () => (remaining.value = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
    remaining.value = Math.ceil(q.remaining / 1000)
    if (!q.paused) tick = setInterval(update, 250)
  }
  const setPlayers = (d) => (players.value = d.players)
  on('game:player-joined', setPlayers)
  on('game:player-left', setPlayers)
  on('game:question', showQuestion)
  on('game:answer-received', (d) => (counts.value = d.counts))
  on('game:question-ended', (d) => { clearInterval(tick); setPlayers(d); correct.value = d.correct; phase.value = 'reveal' })
  on('game:ended', (d) => { clearInterval(tick); setPlayers(d); phase.value = 'ended' })
  on('game:error', (d) => (error.value = d.message))
  on('reconnected', () => rejoin && join(rejoin).catch((e) => (error.value = e.message)))

  function open(code) {
    clearInterval(tick); setRoom(code); pin.value = code; phase.value = 'lobby'
    players.value = []; question.value = null; error.value = ''; rejoin = null
  }
  async function join(data) {
    setRoom(data.pin)
    const state = await send('game:join', data)
    pin.value = data.pin; rejoin = data; me.value = state.me; players.value = state.players; phase.value = state.phase
    if (state.question) showQuestion(state.question)
    if (state.answered) answered.value = -1
  }
  async function act(event, data) {
    error.value = ''
    try { await send(event, { pin: pin.value, ...data }); return true }
    catch (e) { error.value = e.message; return false }
  }
  async function answer(id, choice) {
    if (answered.value !== null) return
    answered.value = choice
    if (!(await act('game:submit-answer', { id, choice, index: question.value.index }))) answered.value = null
  }
  return { me, pin, phase, players, ranked, question, counts, correct, remaining, answered, error, open, join, act, answer }
})
