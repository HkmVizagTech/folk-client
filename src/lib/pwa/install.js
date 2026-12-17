'use client'
import { useSyncExternalStore } from 'react'

/**
 * "Install the app" (PWA). Chrome / Edge / Android fire `beforeinstallprompt`: we keep that event and show our own
 * button. iPhone Safari has no such event, so there we show the two steps (Share -> Add to Home Screen) instead.
 * Nothing is shown once the app is already installed (opened from the home screen).
 */
let deferred = null
let installed = false
const listeners = new Set()
let snapshot = { canPrompt: false, isIos: false, installed: false, ready: false }
const emit = () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const isIos = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && typeof document !== 'undefined' && 'ontouchend' in document)
  const safari = /safari/i.test(ua) && !/crios|fxios|edgios|chrome|android/i.test(ua)
  snapshot = { canPrompt: !!deferred, isIos: isIos && safari, installed, ready: true }
  listeners.forEach((l) => l())
}

const standalone = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

if (typeof window !== 'undefined') {
  installed = standalone()
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit() })
  window.addEventListener('appinstalled', () => { deferred = null; installed = true; emit() })
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', (e) => { installed = e.matches; emit() })
  emit()
}

const SERVER = { canPrompt: false, isIos: false, installed: true, ready: false }
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

/** { canInstall, isIos, install() }: canInstall is true when a button should be shown (and works or explains itself). */
export const useInstall = () => {
  const s = useSyncExternalStore(subscribe, () => snapshot, () => SERVER)
  const install = async () => {
    if (!deferred) return 'unavailable'
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    emit()
    return outcome
  }
  return { ...s, canInstall: s.ready && !s.installed && (s.canPrompt || s.isIos), install }
}
