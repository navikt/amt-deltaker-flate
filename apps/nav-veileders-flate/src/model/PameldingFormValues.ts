import {
  Deltakerliste,
  harBakgrunnsinfo,
  INNHOLD_TYPE_ANNET,
  Tiltakskode
} from 'deltaker-flate-common'
import { z } from 'zod'
import { DeltakerResponse } from '../api/data/deltaker.ts'
import { DeltakelsesprosentValg } from '../utils/utils.ts'
import { bakgrunnsinfoSporsmal } from '../components/pamelding/bakgrunnsinfo-sporsmal.ts'

export const BESKRIVELSE_MAX_TEGN = 250
export const BESKRIVELSE_ANNET_MAX_TEGN = 250

export const deltakelsesprosentFeilmelding =
  'Deltakelsesprosent må være et helt tall fra 1 til 100.'
export const dagerPerUkeFeilmelding =
  'Dager per uke må være et helt tall fra 1 til 5.'

export const erInnholdPakrevd = (tiltakskode: Tiltakskode) =>
  [
    Tiltakskode.ARBEIDSFORBEREDENDE_TRENING,
    Tiltakskode.ARBEIDSRETTET_REHABILITERING,
    Tiltakskode.AVKLARING,
    Tiltakskode.OPPFOLGING
  ].includes(tiltakskode)

export const createPameldingFormSchema = ({
  tiltakskode,
  tilgjengeligInnhold
}: Deltakerliste) =>
  z
    .object({
      innholdsTekst: z
        .string()
        .max(
          BESKRIVELSE_ANNET_MAX_TEGN,
          `Tiltaksinnholdet kan ikke være mer enn ${BESKRIVELSE_MAX_TEGN} tegn.`
        )
        .optional(),
      valgteInnhold: z.string().array(),
      innholdAnnetBeskrivelse: z
        .string()
        .max(
          BESKRIVELSE_MAX_TEGN,
          `Tiltaksinnholdet "Annet" kan ikke være mer enn ${BESKRIVELSE_MAX_TEGN} tegn.`
        )
        .optional(),
      bakgrunnsinformasjon: z
        .string()
        .max(
          bakgrunnsinfoSporsmal.maksTegn,
          `Bakgrunnsinfo kan ikke være mer enn ${bakgrunnsinfoSporsmal.maksTegn} tegn.`
        ),
      deltakelsesprosentValg: z.enum(DeltakelsesprosentValg).optional(),
      deltakelsesprosent: z
        .number({
          error: () => deltakelsesprosentFeilmelding
        })
        .int({ message: deltakelsesprosentFeilmelding })
        .gte(1, { message: deltakelsesprosentFeilmelding })
        .lte(100, { message: deltakelsesprosentFeilmelding })
        .optional(),
      dagerPerUke: z
        .number({
          error: () => dagerPerUkeFeilmelding
        })
        .int({ message: dagerPerUkeFeilmelding })
        .gte(1, { message: dagerPerUkeFeilmelding })
        .lte(5, { message: dagerPerUkeFeilmelding })
        .optional()
    })
    .refine(
      (schema) =>
        !harBakgrunnsinfo(tiltakskode.kode) ||
        schema.bakgrunnsinformasjon.trim().length > 0,
      {
        message: 'Bakgrunnsinfo må fylles ut',
        path: ['bakgrunnsinformasjon']
      }
    )
    .refine(
      (schema) => {
        if (
          tilgjengeligInnhold.innhold.length > 0 &&
          erInnholdPakrevd(tiltakskode.kode)
        ) {
          return schema.valgteInnhold.length > 0
        } else return true
      },
      {
        message: 'Velg minst ett innhold for tiltaket.',
        path: ['valgteInnhold']
      }
    )
    .refine(
      (schema) => {
        if (
          erInnholdPakrevd(tiltakskode.kode) &&
          schema.valgteInnhold?.find(
            (valgtInnhold) => valgtInnhold === INNHOLD_TYPE_ANNET
          )
        ) {
          return schema.innholdAnnetBeskrivelse
            ? schema.innholdAnnetBeskrivelse?.length > 0
            : false
        } else return true
      },
      {
        message: 'Når «Annet» er valgt, må du skrive noe innhold.',
        path: ['innholdAnnetBeskrivelse']
      }
    )
    .refine(
      (schema) => {
        // deltakelsesprosent er påkrevd hvis vi velger NEI
        if (schema.deltakelsesprosentValg === DeltakelsesprosentValg.NEI) {
          return !!schema.deltakelsesprosent
        } else return true
      },
      {
        message: deltakelsesprosentFeilmelding,
        path: ['deltakelsesprosent']
      }
    )

export type PameldingFormValues = z.infer<
  ReturnType<typeof createPameldingFormSchema>
>

export const generateValgtInnholdKoder = (
  pamelding: DeltakerResponse
): string[] => {
  const tilgjengeligInnnholdskoder =
    pamelding.deltakerliste.tilgjengeligInnhold.innhold.map(
      (i) => i.innholdskode
    )

  return (
    pamelding.deltakelsesinnhold?.innhold
      .filter(
        (i) => i.valgt && tilgjengeligInnnholdskoder.includes(i.innholdskode)
      )
      .map((i) => i.innholdskode) ?? []
  )
}

export const generateFormDefaultValues = (
  pamelding: DeltakerResponse
): PameldingFormValues => {
  const showProsentValg = (): DeltakelsesprosentValg => {
    if (pamelding.deltakelsesprosent && pamelding.deltakelsesprosent < 100) {
      return DeltakelsesprosentValg.NEI
    }
    return DeltakelsesprosentValg.JA
  }

  return {
    valgteInnhold: generateValgtInnholdKoder(pamelding),
    innholdAnnetBeskrivelse: getInnholdAnnetBeskrivelse(pamelding),
    innholdsTekst: getInnholdAnnetBeskrivelse(pamelding),
    bakgrunnsinformasjon: pamelding.bakgrunnsinformasjon ?? '',
    deltakelsesprosentValg: showProsentValg(),
    deltakelsesprosent: pamelding.deltakelsesprosent ?? undefined,
    dagerPerUke: pamelding.dagerPerUke ?? undefined
  }
}

export const getInnholdAnnetBeskrivelse = (
  pamelding: DeltakerResponse
): string | undefined => {
  const annetCheckbox = pamelding.deltakelsesinnhold?.innhold.find(
    (i) => i.innholdskode === INNHOLD_TYPE_ANNET
  )

  if (annetCheckbox?.valgt) {
    return annetCheckbox.beskrivelse ?? undefined
  }
  return undefined
}
