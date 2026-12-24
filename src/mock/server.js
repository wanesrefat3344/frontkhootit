// DEMO ONLY: a stand-in server that runs inside the host tab. Scoring and answers stay here.
let game, channel, timeout

const publish = (event, data) => channel.postMessage({ type: 'event', pin: game.pin, event, data })
const players = () => [...game.players.values()].map(({ id, name, avatar, score, right }) => ({ id, name, avatar, score, right }))
const question = () => {
  const { text, options, seconds } = game.quiz.questions[game.index]
  return { text, options, seconds, index: game.index, total: game.quiz.questions.length, remaining: game.paused ? game.left : game.endsAt - Date.now(), paused: game.paused }
}
function finish() {
  clearTimeout(timeout)
  game.phase = 'reveal'
  publish('game:question-ended', { correct: game.quiz.questions[game.index].correct, players: players() })
}
function next() {
  game.index++
  if (game.index >= game.quiz.questions.length) return end()
  Object.assign(game, { phase: 'question', paused: false, answers: new Map() })
  const ms = game.quiz.questions[game.index].seconds * 1000
  game.endsAt = Date.now() + ms
  timeout = setTimeout(finish, ms)
  publish('game:question', question())
}
function end() {
  clearTimeout(timeout)
  game.phase = 'ended'
  publish('game:ended', { players: players() })
}
const actions = {
  'game:join'({ pin, id, name, avatar }) {
    if (!game.players.has(id)) {
      if (game.phase !== 'lobby') return { error: 'started' }
      if (game.players.size >= 100) return { error: 'full' }
      if (players().some((p) => p.name === name)) return { error: 'name' }
      game.players.set(id, { id, name, avatar, score: 0, right: 0 })
      publish('game:player-joined', { players: players() })
    }
    return { me: id, phase: game.phase, players: players(), question: game.phase === 'question' ? question() : null, answered: !!game.answers?.has(id) }
  },
  'game:leave'({ id }) { game.players.delete(id); publish('game:player-left', { players: players(), id }) },
  'game:start'() { if (game.phase === 'lobby' && game.players.size) next() },
  'game:submit-answer'({ id, choice, index }) {
    const player = game.players.get(id)
    if (!player || game.phase !== 'question' || game.paused || index !== game.index || game.answers.has(id)) return { error: 'rejected' }
    game.answers.set(id, choice)
    const q = game.quiz.questions[index]
    if (choice === q.correct) {
      player.right++
      player.score += 500 + Math.round(500 * Math.max(0, game.endsAt - Date.now()) / (q.seconds * 1000))
    }
    publish('game:answer-received', { counts: q.options.map((_, i) => [...game.answers.values()].filter((c) => c === i).length) })
    if (game.answers.size === game.players.size) setTimeout(finish)
  },
  'game:pause'() {
    if (game.phase !== 'question' || game.paused) return
    clearTimeout(timeout); game.paused = true; game.left = game.endsAt - Date.now()
    publish('game:question', question())
  },
  'game:resume'() {
    if (!game.paused) return
    game.paused = false; game.endsAt = Date.now() + game.left; timeout = setTimeout(finish, game.left)
    publish('game:question', question())
  },
  'game:next-question'() { if (game.phase === 'reveal') next() },
  'game:end': end
}
export function hostDemo(quiz) {
  clearTimeout(timeout)
  channel?.close()
  channel = new BroadcastChannel('manara-demo')
  game = { pin: String(Math.floor(100000 + Math.random() * 900000)), quiz, index: -1, phase: 'lobby', players: new Map() }
  channel.onmessage = ({ data: m }) => {
    if (m.type !== 'request' || m.data.pin !== game.pin) return
    channel.postMessage({ type: 'ack', id: m.id, ack: actions[m.event]?.(m.data) || { ok: true } })
  }
  return game.pin
}
