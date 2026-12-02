import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  DeltakerStatusType,
  Oppstartstype,
  Pameldingstype,
  PrisinformasjonType,
  Tiltakskode,
  UKJENT_ARRANGOR
} from 'deltaker-flate-common'
import {
  lagDeltaker,
  renderWithDeltakerContext
} from '../test-utils/deltaker-context-test-utils'
import { DeltakerInfo } from './DeltakerInfo'
import { AppContext } from '../../AppContext.tsx'
import { DeltakerContext } from './DeltakerContext.tsx'
import { DeltakerResponse } from '../../api/data/deltaker.ts'

describe('DeltakerInfo - arrangør', () => {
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
      const deltaker = lagDeltaker(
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

      renderWithDeltakerContext(<DeltakerInfo className="" />, deltaker)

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

describe('DeltakerInfo - Deltakelsesmengde', () => {
  const baseStatus = {
    id: 's1',
    type: DeltakerStatusType.DELTAR,
    aarsak: null,
    gyldigFra: new Date(),
    gyldigTil: null,
    opprettet: new Date()
  }
  const stottetTiltakDeltaker = lagDeltaker({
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
    renderWithDeltakerContext(
      <DeltakerInfo className="" />,
      stottetTiltakDeltaker
    )
    expect(screen.getByText('Deltakelsesmengde')).toBeInTheDocument()
  })

  it('viser nåværende mengde fra toppnivåfeltene når tidslinjen er null', () => {
    renderWithDeltakerContext(<DeltakerInfo className="" />, {
      ...stottetTiltakDeltaker,
      deltakelsesmengder: null
    })

    expect(
      screen.getByText(/80\s% fordelt på 3 dager i uka/)
    ).toBeInTheDocument()
  })

  it('viser bare dager når prosent og tidslinje mangler', () => {
    renderWithDeltakerContext(<DeltakerInfo className="" />, {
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
    renderWithDeltakerContext(<DeltakerInfo className="" />, {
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
    renderWithDeltakerContext(<DeltakerInfo className="" />, {
      ...stottetTiltakDeltaker,
      deltakelsesprosent: null,
      dagerPerUke: null,
      deltakelsesmengder: null
    })

    expect(screen.queryByText('Deltakelsesmengde')).not.toBeInTheDocument()
  })

  it('skjuler deltakelsesmengde når tiltak ikke støtter det', () => {
    renderWithDeltakerContext(
      <DeltakerInfo className="" />,
      ikkeStottetTiltakDeltaker
    )
    expect(screen.queryByText('Deltakelsesmengde')).not.toBeInTheDocument()
  })
})

describe('DeltakerInfo - PrisinformasjonTilGodkjenning', () => {
  const appContextValue = {
    personident: 'p1',
    enhetId: 'e1',
    setPersonident: vi.fn(),
    setEnhetId: vi.fn()
  }

  const renderMedPrisinformasjon = (deltaker: DeltakerResponse) =>
    render(
      <AppContext.Provider value={appContextValue}>
        <DeltakerContext.Provider value={{ deltaker, setDeltaker: vi.fn() }}>
          <DeltakerInfo className="" />
        </DeltakerContext.Provider>
      </AppContext.Provider>
    )

  it('viser seksjon for prisinformasjon til godkjenning med handlingsknapper', () => {
    const deltaker = lagDeltaker(
      {},
      {
        prisinformasjonTilGodkjenning: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 5000
        }
      }
    )

    renderMedPrisinformasjon(deltaker)

    expect(
      screen.getByText('Endring sendt til godkjenning:')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Tilbakekall forslag' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Endre forslag' })
    ).toBeInTheDocument()
  })

  it('skjuler seksjon for prisinformasjon til godkjenning når feltet ikke er satt', () => {
    const deltaker = lagDeltaker()

    renderMedPrisinformasjon(deltaker)

    expect(
      screen.queryByText('Endring sendt til godkjenning:')
    ).not.toBeInTheDocument()
  })
})
