// Single transport for both modes: send(event,data) resolves with the server's ack; on(event,fn) listens.
import { ref } from 'vue'
export const DEMO = import.meta.env.VITE_DEMO !== 'false'
export const connection = ref(DEMO ? 'demo' : 'offline')
const handlers = {}, waiting = new Map(), queue = []
export const on = (event, fn) => (handlers[event] = fn)
const dispatch = (event, data) => handlers[event]?.(data)
let socket, channel, room, delay = 500

function connect() {
  socket = new WebSocket(import.meta.env.VITE_SOCKET_URL.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws')
  socket.onopen = () => {
    delay = 500
    connection.value = 'online'
    socket.send(JSON.stringify({ event: 'auth', data: { token: sessionStorage.getItem('token') } }))
    queue.splice(0).forEach((m) => socket.send(m))
    dispatch('reconnected')
  }
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.ack) waiting.get(m.ack)?.(m.data)
    else dispatch(m.event, m.data)
  }
  socket.onclose = () => {
    connection.value = 'offline'
    setTimeout(connect, delay)
    delay = Math.min(delay * 2, 5000)
  }
}

if (DEMO) {
  channel = new BroadcastChannel('manara-demo')
  channel.onmessage = ({ data: m }) => {
    if (m.type === 'ack') waiting.get(m.id)?.(m.ack)
    if (m.type === 'event' && m.pin === room) dispatch(m.event, m.data)
  }
} else connect()

export const setRoom = (pin) => (room = pin)
export async function send(event, data = {}) {
  const id = crypto.randomUUID()
  const ack = await new Promise((resolve, reject) => {
    let message
    const timer = setTimeout(() => {
      waiting.delete(id)
      const i = queue.indexOf(message)
      if (i >= 0) queue.splice(i, 1)
      reject(new Error('timeout'))
    }, DEMO ? 2000 : 10000)
    waiting.set(id, (a) => { clearTimeout(timer); waiting.delete(id); resolve(a) })
    if (DEMO) return channel.postMessage({ type: 'request', id, event, data })
    message = JSON.stringify({ id, event, data })
    if (socket.readyState === WebSocket.OPEN) socket.send(message)
    else queue.push(message)
  })
  if (ack?.error) throw new Error(ack.error)
  return ack
}
