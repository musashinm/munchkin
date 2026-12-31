import { expect, vi } from 'vitest'
import { page } from 'vitest/browser'

import indexHtml from '../../index.html?raw'
import { STORAGE_KEY, type GameState, type WinLevel } from '@/game/types'

export const PHONE_WIDTH = 390
export const DESKTOP_WIDTH = 1280

// Runs the real entry point in its own iframe. useGame() keeps its state at module level, so only a
// new document gives a test a fresh store, and only reloading that document reads localStorage the
// way a page reload does. The iframe's width is also what the CSS breakpoints see.
export function openApp({ title = 'app', width = PHONE_WIDTH } = {}) {
  const frame = document.createElement('iframe')
  frame.title = title
  frame.style.cssText = `width: ${width}px; height: 800px; border: 0`
  // An unreachable external stylesheet (Google Fonts) would hold back the module script.
  frame.srcdoc = indexHtml.replace(/<link[^>]+href="https?:[^>]*>/g, '')
  document.body.append(frame)
  return page.frameLocator(page.getByTitle(title, { exact: true }))
}

// Waits for a new document with the app mounted in it, so nothing can pass against the old one.
export async function reloadApp(title = 'app') {
  const frame = page.getByTitle(title, { exact: true }).element() as HTMLIFrameElement
  const previousDocument = frame.contentDocument
  frame.contentWindow!.location.reload()
  await vi.waitFor(
    () => {
      expect(frame.contentDocument).not.toBe(previousDocument)
      expect(frame.contentDocument?.querySelector('main')).toBeTruthy()
    },
    { timeout: 10_000 },
  )
}

export function storeGame(
  players: Partial<GameState['players'][number]>[],
  winLevel: WinLevel = 10,
) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, winLevel, players }))
}

// Frames go first: a running app would react to the storage change.
export function closeApps() {
  document.querySelectorAll('iframe').forEach((frame) => frame.remove())
  localStorage.clear()
}
