import { injectDecoratorClientSide } from '@navikt/nav-dekoratoren-moduler'

export const setupNavDekorator = (): void => {
  // Behold klientlasting når HTML-en ikke er levert med dekoratøren.
  if (
    import.meta.env.MODE === 'offline' ||
    document.getElementById('decorator-header')
  ) {
    return
  }

  void injectDecoratorClientSide({
    env: import.meta.env.MODE === 'production' ? 'prod' : 'dev',
    params: {
      level: 'Level4',
      logoutWarning: true,
      teamName: 'amt-deltaker-innbyggers-flate.amt'
    }
  })
}
