import { describe, expect, it } from 'vitest'
import { Tiltakskode } from '../../model/deltaker'
import {
  deltakerHistorikkSchema,
  EndringType,
  vedtakSchema
} from '../../model/deltakerHistorikk'
import type {
  DeltakerEndring,
  Endring,
  Vedtak
} from '../../model/deltakerHistorikk'
import { HistorikkType } from '../../model/forslag'
import { PrisinformasjonType, Tilskuddstype } from '../../model/prisinformasjon'
import { OpplaringRepresenterer } from '../../model/kodeverk'
import { INNHOLD_TYPE_ANNET } from '../../utils/constants'
import { extractText } from '../test-utils'
import { HistorikkEnkeltplassOkonomiGodkjent } from './HistorikkEnkeltplassOkonomiGodkjent'

type Hovedvedtaksgodkjenning = Extract<
  Endring,
  { type: EndringType.GodkjennPrisinfoHovedvedtak }
>
type Endringsvedtaksgodkjenning = Extract<
  Endring,
  { type: EndringType.GodkjennPrisinfoEndringsvedtak }
>
type Prisgodkjenning = Hovedvedtaksgodkjenning | Endringsvedtaksgodkjenning

const vedtak: Vedtak = {
  type: HistorikkType.Vedtak,
  fattet: new Date('2026-10-15T12:00:00'),
  fattetAvNav: true,
  opprettetAv: 'Bernt Besluttersen',
  opprettetAvEnhet: 'Nav Tiltak Oslo',
  opprettet: new Date('2026-10-15T11:00:00'),
  startdato: new Date('2026-11-01'),
  sluttdato: new Date('2027-06-30'),
  deltakelsesinnhold: {
    ledetekst: null,
    innhold: [
      {
        tekst: 'Annet',
        innholdskode: INNHOLD_TYPE_ANNET,
        valgt: true,
        beskrivelse: 'Opplæring ved vedtak'
      }
    ]
  },
  opplaringKategorisering: {
    valgteKategoriseringer: [
      {
        type: OpplaringRepresenterer.UTDANNINGSPROGRAM_ID,
        valgteElementer: [
          {
            id: '8288c03d-94cd-4ac2-8d28-6db590b19c71',
            visningsnavn: 'Utdanningsprogram ved vedtak'
          }
        ]
      }
    ],
    valgteSertifiseringer: []
  },
  dagerPerUke: 3,
  deltakelsesprosent: 60,
  bakgrunnsinformasjon: 'Bakgrunn ved vedtak\nAndre linje'
}

const lagHovedvedtaksgodkjenning = (
  overrides: Partial<Hovedvedtaksgodkjenning> = {}
): Hovedvedtaksgodkjenning => ({
  type: EndringType.GodkjennPrisinfoHovedvedtak,
  prisinformasjon: {
    type: PrisinformasjonType.Anskaffelse,
    pris: 20000,
    begrunnelse: 'Begrunnelse ved vedtak'
  },
  vedtak,
  ...overrides
})

const lagEndringsvedtaksgodkjenning = (
  overrides: Partial<Endringsvedtaksgodkjenning> = {}
): Endringsvedtaksgodkjenning => ({
  type: EndringType.GodkjennPrisinfoEndringsvedtak,
  prisinformasjon: {
    type: PrisinformasjonType.Anskaffelse,
    pris: 25000,
    begrunnelse: 'Dette er en begrunnelse'
  },
  ...overrides
})

const lagDeltakerEndring = (godkjenning: Prisgodkjenning): DeltakerEndring => ({
  type: HistorikkType.Endring,
  endring: godkjenning,
  endretAv: 'Bernt Besluttersen',
  endretAvEnhet: 'Nav Tiltak Oslo',
  endret: new Date('2026-10-15T11:59:59'),
  forslag: null
})

const visHistorikk = (godkjenning: Prisgodkjenning) =>
  extractText(
    HistorikkEnkeltplassOkonomiGodkjent({
      deltakerEndring: lagDeltakerEndring(godkjenning),
      godkjenning,
      tiltakskode: Tiltakskode.HOYERE_UTDANNING
    })
  ).join(' ')

describe('HistorikkEnkeltplassOkonomiGodkjent', () => {
  it('viser vedtaksdetaljer og pris ved hovedvedtak', () => {
    const text = visHistorikk(lagHovedvedtaksgodkjenning())

    expect(text).toContain('Opplæring godkjent')
    expect(text).toContain('Pris og betalingsbetingelser er godkjent')
    expect(text).toContain('Søknaden som ble godkjent')
    expect(text).toContain('01.11.2026')
    expect(text).toContain('30.06.2027')
    expect(text).toContain('Opplæring ved vedtak')
    expect(text).toContain('Utdanningsprogram ved vedtak')
    expect(text).toContain('3 dager')
    expect(text).toContain('Bakgrunn ved vedtak\nAndre linje')
    expect(text.replace(/\u00a0/g, ' ')).toContain('20 000')
    expect(text).toContain('Begrunnelse ved vedtak')
  })

  it('viser prisendring ved endringsvedtak uten hovedvedtakets detaljer', () => {
    const text = visHistorikk(
      lagEndringsvedtaksgodkjenning({
        prisinformasjon: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 35000,
          begrunnelse: null
        }
      })
    )

    expect(text).toContain('Godkjent: Endre pris og betalingsbetingelser')
    expect(text).toContain('Endringen som ble godkjent')
    expect(text).toContain('Nav har kjøpt en plass hos opplæringsstedet')
    expect(text).toContain('Totalkostnaden er')
    expect(text.replace(/\u00a0/g, ' ')).toContain('35 000')
    expect(text).not.toContain('Søknaden som ble godkjent')
    expect(text).not.toContain('vedtak er fattet')
    expect(text).not.toContain('Opplæring ved vedtak')
  })

  it.each([lagHovedvedtaksgodkjenning(), lagEndringsvedtaksgodkjenning()])(
    'viser dato og godkjenner i historikkinnslaget',
    (godkjenning) => {
      const text = visHistorikk(godkjenning)

      expect(text).toContain('15.10.2026')
      expect(text).toContain('Bernt Besluttersen')
      expect(text).toContain('Nav Tiltak Oslo')
    }
  )

  it('viser tilskuddsbeløp og betalingsbetingelser', () => {
    const text = visHistorikk(
      lagEndringsvedtaksgodkjenning({
        prisinformasjon: {
          type: PrisinformasjonType.Tilskudd,
          tilskudd: [{ type: Tilskuddstype.SKOLEPENGER, pris: 12000 }],
          tilleggsopplysninger: 'Betalingsbetingelser ved vedtak'
        }
      })
    )

    expect(text.replace(/\u00a0/g, ' ')).toContain('12 000')
    expect(text).toContain('Utbetaling skjer når utgiftene er dokumentert')
    expect(text).toContain('Betalingsbetingelser ved vedtak')
  })

  it('viser når hovedvedtaket ikke har kostnader', () => {
    const text = visHistorikk(
      lagHovedvedtaksgodkjenning({
        prisinformasjon: {
          type: PrisinformasjonType.IngenKostnader,
          tilleggsopplysninger: 'Gratis ved vedtak'
        }
      })
    )

    expect(text).toContain('Nav skal ikke betale for opplæringen')
    expect(text).toContain('Gratis ved vedtak')
  })

  it('parser hovedvedtak med nøstet vedtak og datoer', () => {
    const historikk = lagDeltakerEndring(lagHovedvedtaksgodkjenning())
    const parsed = deltakerHistorikkSchema.parse(
      JSON.parse(JSON.stringify(historikk))
    )

    expect(parsed).toEqual(historikk)
  })

  it('støtter vedtaksinnslag uten nyere valgfrie felter', () => {
    const eldreVedtak = { ...vedtak }
    delete eldreVedtak.startdato
    delete eldreVedtak.sluttdato
    delete eldreVedtak.opplaringKategorisering
    const parsed = vedtakSchema.parse(JSON.parse(JSON.stringify(eldreVedtak)))

    expect(parsed.startdato).toBeUndefined()
    expect(parsed.sluttdato).toBeUndefined()
    expect(parsed.opplaringKategorisering).toBeUndefined()
    expect(parsed.fattet).toEqual(vedtak.fattet)
    expect(parsed.deltakelsesinnhold).toEqual(vedtak.deltakelsesinnhold)
  })

  it('avviser ugyldig datatype i vedtaket under hovedgodkjenning', () => {
    const historikk = JSON.parse(
      JSON.stringify(lagDeltakerEndring(lagHovedvedtaksgodkjenning()))
    )
    historikk.endring.vedtak.dagerPerUke = 'tre'
    const parsed = deltakerHistorikkSchema.safeParse(historikk)

    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues.map((issue) => issue.path)).toContainEqual([
        'endring',
        'vedtak',
        'dagerPerUke'
      ])
    }
  })
})
