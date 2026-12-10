import type { Pair } from './cafe'

export type Language = 'en' | 'zh'
export type Preferences = { music: boolean; language: Language; narration: boolean; fx: boolean }
export const defaults: Preferences = { music: true, language: 'en', narration: true, fx: true }
export function readPreferences(raw: string | null): Preferences {
  try {
    const p = JSON.parse(raw || 'null')
    // The old voice preference only controlled playback, never the interface.
    return {
      language: p?.language === 'zh' ? 'zh' : 'en',
      music: p?.music !== false,
      fx: p?.fx !== false,
      narration: typeof p?.narration === 'boolean' ? p.narration : p?.voice !== 'off',
    }
  } catch {
    return defaults
  }
}

let ctx: AudioContext | undefined, bus: GainNode | undefined, timer: number | undefined
let beat = 0,
  next = 0,
  speaking = 0
// Each bar has eight eighth notes. Melody, plucked accompaniment and a soft bass
// use a shared audio clock, so rendering a room cannot throw them out of sync.
const tune = [
  [76, 79, 81, 0, 79, 76, 74, 0],
  [72, 0, 76, 79, 83, 0, 79, 0],
  [81, 84, 83, 81, 79, 0, 76, 0],
  [74, 0, 72, 74, 76, 0, 0, 0],
  [77, 0, 81, 84, 86, 84, 81, 0],
  [76, 79, 83, 0, 81, 79, 76, 0],
  [74, 77, 81, 0, 79, 77, 74, 0],
  [72, 0, 0, 0, 0, 0, 67, 71],
  [72, 76, 79, 0, 84, 0, 83, 79],
  [81, 0, 76, 0, 72, 76, 79, 0],
  [77, 81, 84, 0, 81, 0, 79, 77],
  [76, 0, 74, 72, 71, 0, 0, 0],
  [69, 72, 77, 0, 76, 77, 81, 0],
  [79, 83, 86, 0, 84, 83, 79, 0],
  [77, 0, 76, 74, 71, 74, 79, 0],
  [72, 0, 0, 0, 0, 0, 0, 0],
]
const chords = [
  [48, 55, 60, 64],
  [47, 55, 59, 62],
  [45, 52, 57, 60],
  [48, 55, 60, 64],
  [41, 48, 57, 60],
  [40, 47, 55, 59],
  [43, 50, 59, 65],
  [48, 55, 60, 64],
  [48, 55, 60, 64],
  [45, 52, 57, 60],
  [41, 48, 57, 60],
  [40, 47, 55, 59],
  [41, 48, 57, 60],
  [43, 50, 59, 62],
  [43, 50, 59, 65],
  [48, 55, 60, 64],
]
function note(
  midi: number,
  at: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
  music = false,
) {
  if (!ctx || !bus || !midi) return
  const osc = ctx.createOscillator(),
    env = ctx.createGain()
  osc.type = type
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(volume, at + 0.018)
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  osc.connect(env).connect(music ? bus : ctx.destination)
  osc.start(at)
  osc.stop(at + duration + 0.02)
}
function schedule() {
  if (!ctx) return
  if (next < ctx.currentTime) next = ctx.currentTime + 0.03
  while (next < ctx.currentTime + 0.35) {
    const bar = Math.floor(beat / 8) % 16,
      i = beat % 8,
      c = chords[bar],
      n = tune[bar][i]
    note(n, next, 0.92, 0.085, 'sine', true)
    if (n) note(n + 12, next, 0.28, 0.012, 'sine', true)
    if (i % 4 === 0) note(c[i ? 1 : 0], next, 1.05, 0.095, 'triangle', true)
    if (i === 2 || i === 6)
      for (let j = 1; j <= 3; j++) note(c[j], next + j * 0.018, 0.55, 0.036, 'triangle', true)
    if (i === 7) note(c[2], next, 0.4, 0.028, 'sine', true)
    beat++
    next += i % 2 ? 0.265 : 0.335
  }
}
export function music(on: boolean) {
  if (!window.AudioContext) return
  if (!ctx && on) {
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.connect(ctx.destination)
  }
  if (!ctx || !bus) return
  if (on) {
    if (ctx.state === 'suspended') void ctx.resume()
    if (timer !== undefined) return
    bus.gain.setTargetAtTime(0.74, ctx.currentTime, 0.05)
    next = ctx.currentTime + 0.03
    schedule()
    timer = window.setInterval(schedule, 120)
  } else {
    clearInterval(timer)
    timer = undefined
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
  }
}
export function effect(type: 'cash' | 'pet' | 'tap' | 'win' | 'oops', enabled: boolean) {
  if (!enabled || !window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  if (type === 'pet') {
    const o = ctx.createOscillator(),
      v = ctx.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(630, now)
    o.frequency.linearRampToValueAtTime(980, now + 0.09)
    o.frequency.exponentialRampToValueAtTime(500, now + 0.34)
    v.gain.setValueAtTime(0.001, now)
    v.gain.linearRampToValueAtTime(0.1, now + 0.06)
    v.gain.exponentialRampToValueAtTime(0.001, now + 0.37)
    o.connect(v).connect(ctx.destination)
    o.start()
    o.stop(now + 0.38)
    return
  }
  const ns = { cash: [76, 84, 88], win: [72, 76, 79, 84, 88, 91], tap: [79], oops: [67, 64] }[type]
  ns.forEach((n, i) => note(n, now + i * 0.093, type === 'tap' ? 0.16 : 0.48, 0.13))
}
export function silence() {
  speaking++
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}
export function speak(words: Pair, language: Language, unavailable: () => void) {
  silence()
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    unavailable()
    return
  }
  const token = speaking
  const lang = language === 'en' ? 'en-AU' : 'zh-CN'
  const u = new SpeechSynthesisUtterance(words[language === 'en' ? 1 : 0])
  const voices = window.speechSynthesis.getVoices()
  const chosen =
    voices.find((v) => v.lang.replace('_', '-') === lang) ||
    voices.find((v) => v.lang.startsWith(language))
  if (chosen) u.voice = chosen
  u.lang = lang
  u.rate = 0.9
  u.pitch = 1.06
  u.onerror = (e) => {
    if (token === speaking && e.error !== 'canceled' && e.error !== 'interrupted') unavailable()
  }
  window.speechSynthesis.speak(u)
}
