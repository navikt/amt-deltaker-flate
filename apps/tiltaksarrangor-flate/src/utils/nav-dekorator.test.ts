import { injectDecoratorClientSide } from '@navikt/nav-dekoratoren-moduler'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setupNavDekorator } from './nav-dekorator'

vi.mock('@navikt/nav-dekoratoren-moduler', () => ({
  injectDecoratorClientSide: vi.fn().mockResolvedValue(undefined)
}))

vi.mock('./environment', () => ({
  default: { isProd: false, isPreprod: true, isDemo: false }
}))

describe('oppsett av dekoratøren', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('laster ikke dekoratøren på nytt når den finnes i HTML-en', async () => {
    // Arrange
    vi.stubGlobal('document', { getElementById: vi.fn().mockReturnValue({}) })

    // Act
    await setupNavDekorator()

    // Assert
    expect(injectDecoratorClientSide).not.toHaveBeenCalled()
  })

  it('laster dekoratøren i nettleseren når HTML-en mangler den', async () => {
    // Arrange
    vi.stubGlobal('document', { getElementById: vi.fn().mockReturnValue(null) })

    // Act
    await setupNavDekorator()

    // Assert
    expect(injectDecoratorClientSide).toHaveBeenCalledWith(
      expect.objectContaining({
        env: 'dev',
        params: expect.objectContaining({
          context: 'samarbeidspartner',
          simpleFooter: true,
          shareScreen: false,
          level: 'Level4',
          logoutWarning: true
        })
      })
    )
  })
})
