import { injectDecoratorClientSide } from '@navikt/nav-dekoratoren-moduler'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setupNavDekorator } from './nav-dekorator'

vi.mock('@navikt/nav-dekoratoren-moduler', () => ({
  injectDecoratorClientSide: vi.fn().mockResolvedValue(undefined)
}))

describe('oppsett av dekoratøren', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('laster ikke dekoratøren på nytt når den finnes i HTML-en', () => {
    // Arrange
    vi.stubGlobal('document', { getElementById: vi.fn().mockReturnValue({}) })

    // Act
    setupNavDekorator()

    // Assert
    expect(injectDecoratorClientSide).not.toHaveBeenCalled()
  })

  it('laster dekoratøren i nettleseren når HTML-en mangler den', () => {
    // Arrange
    vi.stubGlobal('document', { getElementById: vi.fn().mockReturnValue(null) })

    // Act
    setupNavDekorator()

    // Assert
    expect(injectDecoratorClientSide).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({
          level: 'Level4',
          logoutWarning: true
        })
      })
    )
  })

  it('laster ikke dekoratøren i offline-modus', () => {
    // Arrange
    vi.stubEnv('MODE', 'offline')

    // Act
    setupNavDekorator()

    // Assert
    expect(injectDecoratorClientSide).not.toHaveBeenCalled()
  })
})
