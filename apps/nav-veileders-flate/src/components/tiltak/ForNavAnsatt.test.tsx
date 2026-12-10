import '@testing-library/jest-dom/vitest'
import { screen } from '@testing-library/react'
import { DeltakerStatusType, Tiltakskode } from 'deltaker-flate-common'
import { describe, expect, it, vi } from 'vitest'
import {
  lagDeltaker,
  renderWithDeltakerContext
} from '../test-utils/deltaker-context-test-utils'
import { useFeatureToggles } from '../../hooks/useFeatureToggles.ts'
import { ForNavAnsatt } from './ForNavAnsatt'

vi.mock('../../hooks/useFeatureToggles.ts', () => ({
  useFeatureToggles: vi.fn()
}))

vi.mocked(useFeatureToggles).mockReturnValue({
  erKometMasterForTiltak: () => true
})

const lagDeltakerMedLopenummer = (
  statusType: DeltakerStatusType,
  deltakerlisteOverrides: Parameters<typeof lagDeltaker>[1] = {}
) =>
  lagDeltaker(
    {
      status: {
        id: 's1',
        type: statusType,
        aarsak: null,
        gyldigFra: new Date(),
        gyldigTil: null,
        opprettet: new Date()
      },
      kanEndres: true
    },
    {
      erEnkeltplass: true,
      lopenummer: '2026/42',
      tiltakskode: {
        kode: Tiltakskode.ARBEIDSMARKEDSOPPLAERING,
        visningsnavn: 'Arbeidsmarkedsopplæring'
      },
      ...deltakerlisteOverrides
    }
  )

describe('ForNavAnsatt', () => {
  it.each([
    DeltakerStatusType.SOKT_INN,
    DeltakerStatusType.VURDERES,
    DeltakerStatusType.DELTAR
  ])('viser løpenummer ved status %s', (statusType) => {
    renderWithDeltakerContext(
      <ForNavAnsatt className="" />,
      lagDeltakerMedLopenummer(statusType)
    )

    expect(screen.getByText('Løpenummer: 2026/42')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Endre deltakelse' })
    ).toBeInTheDocument()
  })

  it.each([
    DeltakerStatusType.KLADD,
    DeltakerStatusType.UTKAST_TIL_PAMELDING,
    DeltakerStatusType.AVBRUTT_UTKAST,
    DeltakerStatusType.PABEGYNT_REGISTRERING
  ])('skjuler løpenummer før status Søkt inn (%s)', (statusType) => {
    renderWithDeltakerContext(
      <ForNavAnsatt className="" />,
      lagDeltakerMedLopenummer(statusType)
    )

    expect(screen.queryByText(/Løpenummer:/)).not.toBeInTheDocument()
  })

  it('skjuler løpenummer for andre tiltak enn opplæring', () => {
    renderWithDeltakerContext(
      <ForNavAnsatt className="" />,
      lagDeltakerMedLopenummer(DeltakerStatusType.SOKT_INN, {
        tiltakskode: {
          kode: Tiltakskode.OPPFOLGING,
          visningsnavn: 'Oppfølging'
        }
      })
    )

    expect(screen.queryByText(/Løpenummer:/)).not.toBeInTheDocument()
  })

  it('skjuler løpenummer for deltakelser som ikke er enkeltplass', () => {
    renderWithDeltakerContext(
      <ForNavAnsatt className="" />,
      lagDeltakerMedLopenummer(DeltakerStatusType.SOKT_INN, {
        erEnkeltplass: false
      })
    )

    expect(screen.queryByText(/Løpenummer:/)).not.toBeInTheDocument()
  })

  it('skjuler løpenummer når feltet ikke er mottatt', () => {
    renderWithDeltakerContext(
      <ForNavAnsatt className="" />,
      lagDeltakerMedLopenummer(DeltakerStatusType.SOKT_INN, {
        lopenummer: null
      })
    )

    expect(screen.queryByText(/Løpenummer:/)).not.toBeInTheDocument()
  })
})
