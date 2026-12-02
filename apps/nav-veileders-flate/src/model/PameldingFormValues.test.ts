import { INNHOLD_TYPE_ANNET, Tiltakskode } from 'deltaker-flate-common'
import { describe, expect, it } from 'vitest'
import { getMockDeltaker } from '../mocks/mockDeltakere'
import { DeltakelsesprosentValg } from '../utils/utils'
import {
  createPameldingFormSchema,
  generateFormDefaultValues,
  PameldingFormValues
} from './PameldingFormValues'

const deltaker = getMockDeltaker()
const deltakerliste = {
  ...deltaker.deltakerliste,
  tiltakskode: {
    kode: Tiltakskode.ARBEIDSFORBEREDENDE_TRENING,
    visningsnavn: 'Arbeidsforberedende trening'
  },
  tilgjengeligInnhold: {
    ledetekst: null,
    innhold: [{ tekst: 'Arbeidstrening', innholdskode: 'arbeidstrening' }]
  }
}
const gyldigeVerdier: PameldingFormValues = {
  bakgrunnsinformasjon: 'Trenger hjelp til å finne arbeid',
  valgteInnhold: ['arbeidstrening'],
  deltakelsesprosentValg: DeltakelsesprosentValg.JA
}

describe('createPameldingFormSchema', () => {
  it('godtar formverdier uten tiltakskode og tilgjengelig innhold', () => {
    const schema = createPameldingFormSchema(deltakerliste)

    expect(schema.parse(gyldigeVerdier)).toEqual(gyldigeVerdier)
    expect(schema.shape).not.toHaveProperty('tiltakskode')
    expect(schema.shape).not.toHaveProperty('tilgjengeligInnhold')
  })

  it('bruker grunnlagsdata fra deltakerlisten selv om formverdiene inneholder andre verdier', () => {
    const resultat = createPameldingFormSchema(deltakerliste).safeParse({
      ...gyldigeVerdier,
      tiltakskode: Tiltakskode.JOBBKLUBB,
      tilgjengeligInnhold: [],
      bakgrunnsinformasjon: '   ',
      valgteInnhold: []
    })

    expect(resultat.error?.issues).toEqual([
      expect.objectContaining({
        path: ['bakgrunnsinformasjon'],
        message: 'Bakgrunnsinfo må fylles ut'
      }),
      expect.objectContaining({
        path: ['valgteInnhold'],
        message: 'Velg minst ett innhold for tiltaket.'
      })
    ])
  })

  it.each([
    Tiltakskode.ARBEIDSFORBEREDENDE_TRENING,
    Tiltakskode.ARBEIDSRETTET_REHABILITERING,
    Tiltakskode.AVKLARING,
    Tiltakskode.OPPFOLGING
  ])('krever innholdsvalg når %s har tilgjengelig innhold', (kode) => {
    const schema = createPameldingFormSchema({
      ...deltakerliste,
      tiltakskode: { ...deltakerliste.tiltakskode, kode }
    })

    expect(
      schema.safeParse({ ...gyldigeVerdier, valgteInnhold: [] }).error?.issues
    ).toEqual([
      expect.objectContaining({
        path: ['valgteInnhold'],
        message: 'Velg minst ett innhold for tiltaket.'
      })
    ])
  })

  it('tillater tomt innholdsvalg når deltakerlisten ikke har tilgjengelig innhold', () => {
    const schema = createPameldingFormSchema({
      ...deltakerliste,
      tilgjengeligInnhold: { ledetekst: null, innhold: [] }
    })

    expect(
      schema.safeParse({ ...gyldigeVerdier, valgteInnhold: [] }).success
    ).toBe(true)
  })

  it('tillater tom bakgrunnsinfo og tomt innholdsvalg når tiltaket ikke krever det', () => {
    const schema = createPameldingFormSchema({
      ...deltakerliste,
      tiltakskode: {
        kode: Tiltakskode.JOBBKLUBB,
        visningsnavn: 'Jobbklubb'
      }
    })

    expect(
      schema.safeParse({
        ...gyldigeVerdier,
        bakgrunnsinformasjon: '',
        valgteInnhold: []
      }).success
    ).toBe(true)
  })

  it('krever beskrivelse når annet innhold velges for et tiltak med påkrevd innhold', () => {
    const schema = createPameldingFormSchema(deltakerliste)
    const verdier = {
      ...gyldigeVerdier,
      valgteInnhold: [INNHOLD_TYPE_ANNET]
    }

    expect(schema.safeParse(verdier).error?.issues).toEqual([
      expect.objectContaining({
        path: ['innholdAnnetBeskrivelse'],
        message: 'Når «Annet» er valgt, må du skrive noe innhold.'
      })
    ])
    expect(
      schema.safeParse({
        ...verdier,
        innholdAnnetBeskrivelse: 'Tilpasset arbeidstrening'
      }).success
    ).toBe(true)
  })
})

describe('generateFormDefaultValues', () => {
  it('utelater tiltakskode og tilgjengelig innhold fra formverdiene', () => {
    const verdier = generateFormDefaultValues(deltaker)

    expect(verdier).not.toHaveProperty('tiltakskode')
    expect(verdier).not.toHaveProperty('tilgjengeligInnhold')
    expect(verdier).toHaveProperty('valgteInnhold')
  })
})
