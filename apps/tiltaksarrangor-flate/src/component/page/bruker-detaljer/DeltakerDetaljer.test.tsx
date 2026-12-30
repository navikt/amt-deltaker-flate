import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { TiltakDeltakerStatus } from '../../../api/data/deltaker'
import { Pameldingstype, Tiltakskode } from '../../../api/data/tiltak'
import { DeltakerDetaljer } from './DeltakerDetaljer'

let tiltakskode = Tiltakskode.JOBBKLUBB
let pameldingstype = Pameldingstype.TRENGER_GODKJENNING

vi.mock('./deltaker-detaljer/DeltakerContext', () => ({
  useDeltakerContext: () => ({
    deltaker: {
      deltakerliste: { tiltakskode, pameldingstype },
      tiltakskode,
      navInformasjon: { navkontor: null, navVeileder: null },
      soktInnPa: 'Jobbklubb',
      soktInnDato: null,
      bestillingTekst: null,
      innhold: null,
      status: { type: TiltakDeltakerStatus.SOKT_INN },
      gjeldendeVurderingFraArrangor: null
    }
  })
}))

vi.mock('./deltaker-detaljer/DeltakelseInfo', () => ({
  DeltakelseInfo: () => null
}))
vi.mock('./nav-info-panel/NavInfoPanel', () => ({
  NavInfoPanel: () => null
}))
vi.mock('./veileder-panel/VeilederPanel', () => ({
  VeilederPanel: () => null
}))
vi.mock('./deltaker-detaljer/vurdering/VurderDeltakelseKnapp', () => ({
  VurderDeltakelseKnapp: () => <button>Vurder</button>
}))

describe('DeltakerDetaljer', () => {
  it.each([Tiltakskode.JOBBKLUBB, Tiltakskode.GRUPPE_ARBEIDSMARKEDSOPPLAERING])(
    'viser vurderingsvalg for innsøkt deltaker på %s',
    (kode) => {
      tiltakskode = kode
      pameldingstype = Pameldingstype.TRENGER_GODKJENNING

      const markup = renderToStaticMarkup(
        <DeltakerDetaljer visTildeling={false} />
      )

      expect(markup).toContain('<button>Vurder</button>')
    }
  )

  it('viser ikke vurderingsvalg for jobbklubb med direkte vedtak', () => {
    tiltakskode = Tiltakskode.JOBBKLUBB
    pameldingstype = Pameldingstype.DIREKTE_VEDTAK

    const markup = renderToStaticMarkup(
      <DeltakerDetaljer visTildeling={false} />
    )

    expect(markup).not.toContain('<button>Vurder</button>')
  })
})
