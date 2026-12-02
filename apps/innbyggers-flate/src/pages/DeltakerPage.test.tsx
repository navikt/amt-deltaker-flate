import '@testing-library/jest-dom/vitest'
import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DeltakerStatusType,
  Oppstartstype,
  Pameldingstype,
  PrisinformasjonType,
  Tiltakskode,
  UKJENT_ARRANGOR
} from 'deltaker-flate-common'
import { trackUnhandledRejections } from 'deltaker-flate-common/test-utils/unhandled-rejections'
import { useSearchParams } from 'react-router-dom'
import { getHistorikk } from '../api/api'
import { DeltakerPage } from './DeltakerPage'
import {
  lagInnbyggerDeltaker,
  renderWithInnbyggerDeltakerContext
} from './test-utils'

vi.mock('../api/api.ts', () => ({
  getHistorikk: vi.fn()
}))

vi.mock('react-router-dom', () => ({
  useSearchParams: vi.fn()
}))

beforeEach(() => {
  window.scrollTo = vi.fn()
  vi.mocked(useSearchParams).mockReturnValue([new URLSearchParams(), vi.fn()])
})

describe('DeltakerPage - arrangør', () => {
  it.each([
    {
      arrangor: { navn: 'Ny arrangør', organisasjonsnummer: '123456789' },
      forventetNavn: 'Ny arrangør'
    },
    { arrangor: null, forventetNavn: UKJENT_ARRANGOR },
    { arrangor: undefined, forventetNavn: UKJENT_ARRANGOR }
  ])(
    'viser $forventetNavn i status og delingsinformasjon',
    ({ arrangor, forventetNavn }) => {
      const deltaker = lagInnbyggerDeltaker(
        {
          startdato: null,
          status: {
            id: 's1',
            type: DeltakerStatusType.VENTER_PA_OPPSTART,
            aarsak: null,
            gyldigFra: new Date(),
            gyldigTil: null,
            opprettet: new Date()
          }
        },
        {
          arrangor,
          tiltakskode: {
            kode: Tiltakskode.VARIG_TILRETTELAGT_ARBEID_SKJERMET,
            visningsnavn: 'Varig tilrettelagt arbeid i skjermet virksomhet'
          },
          oppstartstype: Oppstartstype.LOPENDE,
          pameldingstype: Pameldingstype.DIREKTE_VEDTAK
        }
      )

      renderWithInnbyggerDeltakerContext(<DeltakerPage />, deltaker)

      expect(
        screen.getByText(`${forventetNavn} avgjør om du tilbys plass.`, {
          exact: false
        })
      ).toBeInTheDocument()
      expect(
        screen.getByText(`Nav samarbeider med ${forventetNavn}.`)
      ).toBeInTheDocument()
    }
  )
})

describe('DeltakerPage - Deltakelsesmengde', () => {
  const baseStatus = {
    id: 's1',
    type: DeltakerStatusType.VENTER_PA_OPPSTART,
    aarsak: null,
    gyldigFra: new Date(),
    gyldigTil: null,
    opprettet: new Date()
  }
  const stottetTiltakDeltaker = lagInnbyggerDeltaker({
    status: baseStatus
  })
  const ikkeStottetTiltakDeltaker = {
    ...stottetTiltakDeltaker,
    deltakerliste: {
      ...stottetTiltakDeltaker.deltakerliste,
      tiltakskode: {
        kode: Tiltakskode.OPPFOLGING,
        visningsnavn: 'Oppfølging'
      }
    }
  }
  it('viser deltakelsesmengde når tiltak støtter det', () => {
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, stottetTiltakDeltaker)
    expect(screen.getByText('Deltakelsesmengde')).toBeInTheDocument()
  })

  it('viser nåværende mengde fra toppnivåfeltene når tidslinjen er null', () => {
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, {
      ...stottetTiltakDeltaker,
      deltakelsesmengder: null
    })

    expect(
      screen.getByText(/80\s% fordelt på 3 dager i uka/)
    ).toBeInTheDocument()
  })

  it('viser bare dager når prosent og tidslinje mangler', () => {
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, {
      ...stottetTiltakDeltaker,
      deltakelsesprosent: null,
      deltakelsesmengder: null
    })

    expect(screen.getByText('3 dager i uka')).toBeInTheDocument()
    expect(screen.queryByText(/100.*%/)).not.toBeInTheDocument()
  })

  it('viser dato og ikke satt ved planlagt tømming av deltakelsesmengde', () => {
    const tomPeriode = {
      deltakelsesprosent: null,
      dagerPerUke: null,
      gyldigFra: new Date(2027, 0, 15)
    }
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, {
      ...stottetTiltakDeltaker,
      deltakelsesmengder: {
        nesteDeltakelsesmengde: tomPeriode,
        sisteDeltakelsesmengde: tomPeriode
      }
    })

    expect(screen.getByText('Nåværende periode:')).toBeInTheDocument()
    expect(
      screen.getByText(/80\s% fordelt på 3 dager i uka/)
    ).toBeInTheDocument()
    expect(screen.getByText(/Neste periode \(fom\./)).toHaveTextContent(
      'Neste periode (fom. 15.01.2027):'
    )
    expect(screen.getByText('(ikke satt)')).toBeInTheDocument()
  })

  it('skjuler mengdeseksjonen når ingen mengde er registrert', () => {
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, {
      ...stottetTiltakDeltaker,
      deltakelsesprosent: null,
      dagerPerUke: null,
      deltakelsesmengder: null
    })

    expect(screen.queryByText('Deltakelsesmengde')).not.toBeInTheDocument()
  })

  it('skjuler deltakelsesmengde når tiltak ikke støtter det', () => {
    renderWithInnbyggerDeltakerContext(
      <DeltakerPage />,
      ikkeStottetTiltakDeltaker
    )
    expect(screen.queryByText('Deltakelsesmengde')).not.toBeInTheDocument()
  })
})

describe('DeltakerPage - prisinformasjon til godkjenning', () => {
  it('viser prisinformasjon til godkjenning når forslaget finnes', () => {
    const deltaker = lagInnbyggerDeltaker(
      {},
      {
        prisinformasjonTilGodkjenning: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 5000
        }
      }
    )

    renderWithInnbyggerDeltakerContext(<DeltakerPage />, deltaker)

    expect(
      screen.getByRole('heading', { name: 'Endring sendt til godkjenning:' })
    ).toBeInTheDocument()
    expect(screen.getByText('Venter på godkjenning')).toBeInTheDocument()
  })

  it('skjuler prisinformasjon til godkjenning når forslaget mangler', () => {
    renderWithInnbyggerDeltakerContext(<DeltakerPage />, lagInnbyggerDeltaker())

    expect(
      screen.queryByRole('heading', { name: 'Endring sendt til godkjenning:' })
    ).not.toBeInTheDocument()
  })
})

describe('DeltakerPage - historikk', () => {
  it('viser feilmelding uten uhåndtert avvisning når historikk ikke kan hentes', async () => {
    vi.mocked(getHistorikk).mockRejectedValue(new Error('Request failed'))
    const unhandledRejections = trackUnhandledRejections()

    try {
      renderWithInnbyggerDeltakerContext(
        <DeltakerPage />,
        lagInnbyggerDeltaker({
          status: {
            id: 's1',
            type: DeltakerStatusType.VENTER_PA_OPPSTART,
            aarsak: null,
            gyldigFra: new Date(),
            gyldigTil: null,
            opprettet: new Date()
          }
        })
      )

      fireEvent.click(screen.getByRole('button', { name: 'Se endringer' }))

      expect(
        await screen.findByText(
          'Beklager, vi kunne ikke hente historiske endringer på tiltaket.'
        )
      ).toBeInTheDocument()
      await new Promise((resolve) => setTimeout(resolve, 0))

      expect(unhandledRejections.rejections).toEqual([])
    } finally {
      unhandledRejections.stop()
    }
  })
})
