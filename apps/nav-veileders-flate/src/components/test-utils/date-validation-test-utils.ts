import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect } from 'vitest'

export const fyllInnDatoOgForventFeilEtterLagre = async ({
  user,
  input,
  value,
  message
}: {
  user: ReturnType<typeof userEvent.setup>
  input: HTMLElement
  value: string
  message: string
}) => {
  await user.clear(input)
  if (value) await user.type(input, value)
  await user.tab()

  expect(screen.getByText(message)).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Lagre' }))

  expect(screen.getByText(message)).toBeVisible()
  expect(input).toHaveValue(value)
}
