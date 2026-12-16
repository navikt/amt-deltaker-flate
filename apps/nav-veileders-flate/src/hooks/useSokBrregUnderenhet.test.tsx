import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sokUnderenhet } from '../api/api-enkeltplass'
import { useSokBrregUnderenhet } from './useSokBrregUnderenhet'

vi.mock('../api/api-enkeltplass', () => ({
  sokUnderenhet: vi.fn()
}))

const renderSokHook = (sokestreng: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  return renderHook(() => useSokBrregUnderenhet(sokestreng, '0101'), {
    wrapper
  })
}

describe('useSokBrregUnderenhet', () => {
  beforeEach(() => {
    vi.mocked(sokUnderenhet).mockReset()
    vi.mocked(sokUnderenhet).mockResolvedValue([])
  })

  it('søker med en søkestreng på 50 tegn', async () => {
    const sokestreng = 'a'.repeat(50)

    renderSokHook(sokestreng)

    await waitFor(() => {
      expect(sokUnderenhet).toHaveBeenCalledWith(sokestreng, '0101')
    })
  })

  it('søker med maksimalt 50 tegn når søkestrengen er lengre', async () => {
    const sokestreng = 'a'.repeat(51)

    renderSokHook(sokestreng)

    await waitFor(() => {
      expect(sokUnderenhet).toHaveBeenCalledWith(
        sokestreng.slice(0, 50),
        '0101'
      )
    })
  })
})
