import { afterEach, beforeAll, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { DESKTOP_WIDTH, PHONE_WIDTH, closeApps, openApp, reloadApp, storeGame } from './openApp'

// Absence is checked by text or with includeHidden: a plain role query also skips a dialog that is
// closed or inert but still mounted.
beforeAll(() => page.viewport(DESKTOP_WIDTH, 900))
afterEach(closeApps)

it('adds a player, refuses a blank name, and keeps the player after a reload', async () => {
  const app = openApp()
  await app.getByRole('button', { name: 'Add a player' }).click()
  const dialog = app.getByRole('dialog', { name: 'Add player' })
  await dialog.getByRole('textbox').fill('   ')
  await dialog.getByRole('button', { name: 'Add' }).click()
  await expect.element(dialog.getByText('Enter a name.')).toBeVisible()

  await dialog.getByRole('textbox').fill('Ana')
  await dialog.getByText('Female').click()
  await dialog.getByRole('button', { name: 'Add' }).click()
  await expect
    .element(app.getByRole('heading', { name: 'Add player', includeHidden: true }))
    .not.toBeInTheDocument()
  await expect
    .element(app.getByRole('button', { name: /Level 1 Ana F Bonus 0 · Total 1/ }))
    .toBeVisible()

  await reloadApp()
  await expect
    .element(app.getByRole('button', { name: /Level 1 Ana F Bonus 0 · Total 1/ }))
    .toBeVisible()
})

it('edits name, gender, level and bonus, and keeps them after a reload', async () => {
  storeGame([{ id: 'ana', name: 'Ana', gender: 'F', level: 3, bonus: 0 }])
  const app = openApp()
  await app.getByRole('button', { name: /Ana/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Edit player' })
  await dialog.getByRole('textbox', { name: 'Name' }).fill('Bob')
  await dialog.getByText('Male').click()
  await dialog.getByRole('button', { name: 'Increase level' }).click()
  await dialog.getByRole('button', { name: 'Decrease bonus' }).click()
  await dialog.getByRole('button', { name: 'Decrease bonus' }).click()
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect.element(app.getByText('Edit player')).not.toBeInTheDocument()
  await expect
    .element(app.getByRole('button', { name: /Level 4 Bob M Bonus -2 · Total 2/ }))
    .toBeVisible()

  await reloadApp()
  await expect
    .element(app.getByRole('button', { name: /Level 4 Bob M Bonus -2 · Total 2/ }))
    .toBeVisible()
})

it('removes a player only on the second tap', async () => {
  storeGame([
    { id: 'ana', name: 'Ana' },
    { id: 'bob', name: 'Bob' },
  ])
  const app = openApp()
  await app.getByRole('button', { name: /Ana/ }).click()
  await app.getByRole('button', { name: 'Remove player' }).click()
  const confirmButton = app.getByRole('button', { name: 'Tap again to remove' })
  await expect.element(confirmButton).toBeVisible()
  await expect.element(app.getByText('Ana').first()).toBeInTheDocument()

  await confirmButton.click()
  await expect.element(app.getByText('Edit player')).not.toBeInTheDocument()
  await expect.element(app.getByText('Ana')).not.toBeInTheDocument()
  await expect.element(app.getByRole('button', { name: /Bob/ })).toBeVisible()
})

it('replaces the edit dialog with the win dialog when a level-up wins', async () => {
  storeGame([{ id: 'ana', name: 'Ana', level: 9 }])
  const app = openApp()
  await app.getByRole('button', { name: /Ana/ }).click()
  await app.getByRole('button', { name: 'Increase level' }).click()
  await expect.element(app.getByRole('dialog', { name: 'Ana wins!' })).toBeVisible()
  await expect.element(app.getByText('Edit player')).not.toBeInTheDocument()
})

it('keeps a win dismissed with Esc closed until the player wins again', async () => {
  storeGame([{ id: 'ana', name: 'Ana', level: 10 }])
  const app = openApp()
  const winDialog = app.getByRole('dialog', { name: 'Ana wins!' })
  await expect.element(winDialog).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(app.getByText('Ana wins!')).not.toBeInTheDocument()

  // An unrelated change while she's still the winner must not reopen it.
  await app.getByRole('button', { name: /Ana/ }).click()
  await app.getByRole('button', { name: 'Increase bonus' }).click()
  const editDialog = app.getByRole('dialog', { name: 'Edit player' })
  await expect.element(editDialog.getByText('+1', { exact: true })).toBeVisible()
  await expect.element(app.getByText('Ana wins!')).not.toBeInTheDocument()

  await app.getByRole('button', { name: 'Decrease level' }).click()
  await app.getByRole('button', { name: 'Increase level' }).click()
  await expect.element(winDialog).toBeVisible()
})

it('opens the win dialog again after a reload, even when it was dismissed', async () => {
  storeGame([{ id: 'ana', name: 'Ana', level: 10 }])
  const app = openApp()
  const winDialog = app.getByRole('dialog', { name: 'Ana wins!' })
  await expect.element(winDialog).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(app.getByText('Ana wins!')).not.toBeInTheDocument()

  await reloadApp()
  await expect.element(winDialog).toBeVisible()
})

it('opens the win dialog when another tab records the win', async () => {
  storeGame([{ id: 'ana', name: 'Ana', level: 9 }])
  const app = openApp()
  const otherTab = openApp({ title: 'other tab' })
  await expect.element(app.getByRole('button', { name: /Ana/ })).toBeVisible()
  await otherTab.getByRole('button', { name: /Ana/ }).click()
  await otherTab.getByRole('button', { name: 'Increase level' }).click()
  await expect.element(app.getByRole('dialog', { name: 'Ana wins!' })).toBeVisible()
})

it('resets the players on a rematch and clears them on a confirmed new game', async () => {
  storeGame([
    { id: 'ana', name: 'Ana', gender: 'F', level: 10, bonus: 5 },
    { id: 'bob', name: 'Bob', gender: 'M', level: 4, bonus: -2 },
  ])
  const app = openApp()
  await app.getByRole('button', { name: 'Rematch' }).click()
  await expect.element(app.getByText('Ana wins!')).not.toBeInTheDocument()
  await expect
    .element(app.getByRole('button', { name: /Level 1 Ana F Bonus 0 · Total 1/ }))
    .toBeVisible()
  await expect
    .element(app.getByRole('button', { name: /Level 1 Bob M Bonus 0 · Total 1/ }))
    .toBeVisible()

  const newGameDialog = app.getByRole('dialog', { name: 'Start a new game?' })
  await app.getByRole('button', { name: 'New game' }).click()
  await newGameDialog.getByRole('button', { name: 'Cancel' }).click()
  await expect.element(app.getByText('Start a new game?')).not.toBeInTheDocument()
  await expect.element(app.getByRole('button', { name: /Ana/ })).toBeVisible()

  await app.getByRole('button', { name: 'New game' }).click()
  await newGameDialog.getByRole('button', { name: 'New game' }).click()
  await expect.element(app.getByText('Start a new game?')).not.toBeInTheDocument()
  await expect.element(app.getByText(/No players yet/)).toBeVisible()
})

it('clears the players on a new game from the win dialog', async () => {
  storeGame([
    { id: 'ana', name: 'Ana', level: 10 },
    { id: 'bob', name: 'Bob' },
  ])
  const app = openApp()
  await app
    .getByRole('dialog', { name: 'Ana wins!' })
    .getByRole('button', { name: 'New game' })
    .click()
  await expect.element(app.getByText('Ana wins!')).not.toBeInTheDocument()
  await expect.element(app.getByText(/No players yet/)).toBeVisible()
})

it('blocks win level 10 while a player is above level 9', async () => {
  storeGame([{ id: 'ana', name: 'Ana', level: 10 }], 20)
  const app = openApp()
  await app.getByRole('button', { name: 'Change win level' }).click()
  const winLevel10 = app.getByRole('button', { name: '10 Standard game' })
  await expect.element(winLevel10).toBeDisabled()
  await app.getByRole('button', { name: 'Cancel' }).click()
  await expect.element(app.getByText('Standard game')).not.toBeInTheDocument()

  await app.getByRole('button', { name: /Ana/ }).click()
  await app.getByRole('button', { name: 'Decrease level' }).click()
  await app.getByRole('button', { name: 'Done' }).click()
  await app.getByRole('button', { name: 'Change win level' }).click()
  await winLevel10.click()
  await expect.element(app.getByText('Standard game')).not.toBeInTheDocument()
  await expect
    .element(app.getByRole('button', { name: 'Change win level' }).getByText('10'))
    .toBeVisible()
})

it.each([
  { layout: 'rows on a phone', width: PHONE_WIDTH, listDisplay: 'flex', hasEditLabel: false },
  { layout: 'cards on a desktop', width: DESKTOP_WIDTH, listDisplay: 'grid', hasEditLabel: true },
])('shows each player once, as $layout', async ({ width, listDisplay, hasEditLabel }) => {
  storeGame([{ id: 'ana', name: 'Ana', gender: 'F', level: 4, bonus: 3 }])
  const app = openApp({ width })
  await expect.element(app.getByRole('list')).toHaveStyle({ display: listDisplay })
  const player = app.getByRole('button', { name: /Level 4 Ana F Bonus \+3 · Total 7/ })
  await expect.element(player).toBeVisible()
  // By name only, so a second control showing another score is counted too.
  const playerControls = app.getByRole('button', { name: /Ana/ })
  expect(playerControls.elements()).toHaveLength(1)
  expect(playerControls.element().textContent.includes('Edit')).toBe(hasEditLabel)
  await player.click()
  await expect.element(app.getByRole('dialog', { name: 'Edit player' })).toBeVisible()
})
