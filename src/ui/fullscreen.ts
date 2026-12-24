import { useSyncExternalStore } from 'react'

/** Opened from the home screen, so there's no browser bar to hide. */
const installed = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches && !document.fullscreenElement

/** iPhones don't let web pages do this. There, the home screen is the only way. */
export const canFullscreen = () => document.fullscreenEnabled === true && !installed()

export function enterFullscreen() {
  if (canFullscreen() && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
}

export function exitFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}

/**
 * Phones and tablets only. Touch alone doesn't tell: touchscreen PCs have it, and so
 * does a desktop browser's phone preview. The platform gives those away.
 */
const onDesktop = () => /^(Win|Linux (x86|i\d86))/.test(navigator.platform) || (/^Mac/.test(navigator.platform) && navigator.maxTouchPoints === 0)

export function enterFullscreenOnMobile() {
  if (!onDesktop() && matchMedia('(pointer: coarse)').matches) enterFullscreen()
}

export const useIsFullscreen = () =>
  useSyncExternalStore(
    (changed) => {
      document.addEventListener('fullscreenchange', changed)
      return () => document.removeEventListener('fullscreenchange', changed)
    },
    () => document.fullscreenElement !== null,
  )
