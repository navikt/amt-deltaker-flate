import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://dekoratoren.ekstern.dev.nav.no/**', (route) =>
    route.abort()
  )
  await page.route(
    'https://www.nav.no/samarbeidspartner/deltakeroversikt',
    (route) => route.abort()
  )
})

const sjekkUU = async (page: Page, testid: string) => {
  await expect(page.getByTestId(testid)).toBeVisible()
  const accessibilityScanResults = await new AxeBuilder({ page })
    .disableRules(['svg-img-alt'])
    .analyze()

  expect(accessibilityScanResults.violations).toEqual([])
}

const gaTilTiltakGjennomforingOversikt = async (page: Page) => {
  await page.goto('/deltakeroversikt/')
  await expect(page.getByTestId('gjennomforing-oversikt-page')).toBeVisible()
}

const navigerTilTiltakGjennomforingDetaljer = async (page: Page) => {
  await page
    .getByTestId('gjennomforing-oversikt-page')
    .locator('a:not([data-testid="rad_adressebeskyttet"])')
    .nth(2)
    .click()

  await expect(page.getByTestId('gjennomforing-detaljer-page')).toBeVisible()
}

const navigerTilDeltakerDetaljer = async (page: Page) => {
  await page
    .getByTestId('gjennomforing-detaljer-page')
    .locator('tbody')
    .getByRole('link')
    .first()
    .click()

  await expect(page.getByTestId('bruker-detaljer-page')).toBeVisible()
}

const sjekkTabellScrolling = async (page: Page, pageTestId: string) => {
  const table = page.getByRole('table')
  const scrollContainer = page.getByRole('region').filter({ has: table })
  await expect(table).toBeVisible()
  const filter = page.getByTestId(pageTestId).locator(':scope > section')
  const filterBounds = await filter.boundingBox()
  const tableBounds = await scrollContainer.boundingBox()
  const viewport = page.viewportSize()
  expect(filterBounds).not.toBeNull()
  expect(tableBounds).not.toBeNull()
  if (!filterBounds || !tableBounds || !viewport) {
    throw new Error('Mangler tabell, filter eller skjermstørrelse')
  }
  if (viewport.width <= 800) {
    expect(tableBounds.y).toBeGreaterThanOrEqual(
      filterBounds.y + filterBounds.height
    )
    expect(Math.abs(tableBounds.x - filterBounds.x)).toBeLessThanOrEqual(1)
  } else {
    expect(tableBounds.x).toBeGreaterThanOrEqual(
      filterBounds.x + filterBounds.width
    )
  }
  await expect
    .poll(() =>
      scrollContainer.evaluate(
        (element) => element.scrollWidth > element.clientWidth
      )
    )
    .toBe(true)

  const forsteLenke = table.getByRole('link').first()
  await forsteLenke.focus()
  await forsteLenke.press('ArrowRight')
  await expect
    .poll(() => scrollContainer.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0)

  await scrollContainer.evaluate((element) => {
    element.scrollLeft = element.scrollWidth
  })
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }))
  await expect.poll(() => page.evaluate(() => window.scrollX)).toBe(0)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
    )
    .toBeLessThanOrEqual(1)

  const sisteKolonne = table.getByRole('columnheader').last()
  await expect
    .poll(() =>
      sisteKolonne.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect()
        const container = element.closest('section')?.getBoundingClientRect()
        return (
          !!container &&
          left >= container.left - 1 &&
          right <= container.right + 1
        )
      })
    )
    .toBe(true)

  await table.evaluate((element) =>
    window.scrollTo({
      top: window.scrollY + element.getBoundingClientRect().top + 100,
      behavior: 'instant'
    })
  )
  const header = table.locator('thead')
  await expect
    .poll(() =>
      header.evaluate((element) =>
        Math.abs(element.getBoundingClientRect().top)
      )
    )
    .toBeLessThanOrEqual(1)
  await expect
    .poll(() => scrollContainer.evaluate((element) => element.scrollTop))
    .toBe(0)

  await page.evaluate(() => window.scrollBy({ top: 100, behavior: 'instant' }))
  await expect
    .poll(() =>
      header.evaluate((element) =>
        Math.abs(element.getBoundingClientRect().top)
      )
    )
    .toBeLessThanOrEqual(1)
}

for (const width of [320, 640, 800, 801]) {
  test(`Mine deltakere har lokal tabellscroll ved ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 400 })
    await page.goto('/deltakeroversikt/mine-deltakere')
    await sjekkTabellScrolling(page, 'deltakerliste-veileder-page')
  })

  test(`Deltakerliste har lokal tabellscroll ved ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 400 })
    await gaTilTiltakGjennomforingOversikt(page)
    await navigerTilTiltakGjennomforingDetaljer(page)
    await sjekkTabellScrolling(page, 'gjennomforing-detaljer-page')
  })
}

test.describe('Smoketest og UU', () => {
  test('Tiltaksgjennomføring oversikt skal oppfylle UU-krav', async ({
    page
  }) => {
    await gaTilTiltakGjennomforingOversikt(page)
    await sjekkUU(page, 'gjennomforing-oversikt-page')
  })

  test('Deltakerliste skal oppfylle UU-krav', async ({ page }) => {
    await gaTilTiltakGjennomforingOversikt(page)
    await navigerTilTiltakGjennomforingDetaljer(page)
    await sjekkUU(page, 'gjennomforing-detaljer-page')
  })

  test('Deltakerdetaljer skal oppfylle UU-krav', async ({ page }) => {
    await gaTilTiltakGjennomforingOversikt(page)
    await navigerTilTiltakGjennomforingDetaljer(page)
    await navigerTilDeltakerDetaljer(page)
    await sjekkUU(page, 'bruker-detaljer-page')
  })

  test('Legg til liste-siden skal oppfylle UU-krav', async ({ page }) => {
    await page.goto('/deltakeroversikt/legg-til-deltakerliste')
    await sjekkUU(page, 'administrer-deltakerlister-page')
  })
})
