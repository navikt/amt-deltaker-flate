import dayjs from 'dayjs'
import nb from 'dayjs/locale/nb'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import {
  DeltakerStatusAarsakType,
  Oppstartstype,
  Pameldingstype,
  Tiltakskode,
  TiltakskodeResponse
} from '../model/deltaker'
import { Prisinformasjon, PrisinformasjonType } from '../model/prisinformasjon'
import { EMDASH } from './constants'

dayjs.locale(nb)
dayjs.extend(customParseFormat)

export const DATO_FORMATS = [
  'D.M.YY',
  'D.MM.YY',
  'DD.M.YY',
  'DD.MM.YY',
  'D.M.YYYY',
  'D.MM.YYYY',
  'DD.M.YYYY',
  'DD.MM.YYYY',
  'D/M/YY',
  'D/MM/YY',
  'DD/M/YY',
  'DD/MM/YY',
  'D/M/YYYY',
  'D/MM/YYYY',
  'DD/M/YYYY',
  'DD/MM/YYYY',
  'D-M-YY',
  'D-MM-YY',
  'DD-M-YY',
  'DD-MM-YY',
  'D-M-YYYY',
  'D-MM-YYYY',
  'DD-M-YYYY',
  'DD-MM-YYYY',
  'DDMMYYYY',
  'DDMMYY'
]

/**
 * Sjekker om value har gyldig format utifra DATO_FORMATS, ikke om datoen finnes: 32.01.2027 har gyldig format.
 * Kalenderdatoen valideres separat med getDayjsFromString.
 */
export const harGyldigDatoformat = (value: string) =>
  DATO_FORMATS.some(
    (format) =>
      value.length === format.length &&
      // D, M og Y krever et siffer; skilletegn må samsvare nøyaktig.
      [...format].every((tegn, index) =>
        'DMY'.includes(tegn)
          ? value[index] >= '0' && value[index] <= '9'
          : value[index] === tegn
      )
  )

/**
 * Returns true if date is not null or undefined and is a valid date.
 */
export const isValidDate = (date?: string | null) => {
  return date ? dayjs(date).isValid() : false
}

/**
 * Returns a dayjs object from a date string if the string is valid.
 * Should be used with DatePicker.Input
 * @param dateString
 * @returns dayjs object or undefined
 */
export const getDayjsFromString = (dateString?: string | null) => {
  if (!dateString) return undefined
  for (const format of DATO_FORMATS) {
    const date = dayjs(dateString, format, true)
    if (date.isValid()) return date
  }
  return undefined
}

export const getDateFromString = (dateString?: string | null) => {
  return dateString && dayjs(dateString).isValid()
    ? dayjs(dateString).toDate()
    : undefined
}

/**
 * Returns a string representing the date displying month name ('DD. MMMM YYYY')
 * Returnerer en Date fra string fra DatePicker.Input komponenten.
 * @param dateString Dato string fra DatePicker.Input komponenten.
 * @returns
 */
export const getDateFromNorwegianStringFormat = (
  dateString?: string | null
) => {
  if (!dateString) return undefined

  const firstDotIndex = dateString.indexOf('.')
  const seccondDotIndex = dateString.indexOf('.', firstDotIndex + 1)

  const date = dateString.substring(0, firstDotIndex)
  const month = dateString.substring(firstDotIndex + 1, seccondDotIndex)
  const year = dateString.substring(seccondDotIndex + 1, dateString.length)

  const validDateString = `${month}.${date}.${year}`

  return dayjs(validDateString).isValid()
    ? dayjs(validDateString).toDate()
    : undefined
}

/**
 * Returns a string represaenting the date displying month name ('DD. MMMM YYYY')
 * @param dateStr Date as string
 * @returns date string with format 'DD. MMMM YYYY'
 */
export const formatDateStrWithMonthName = (
  dateStr: string | null | undefined
): string => {
  if (!dateStr) return EMDASH
  const date = dayjs(dateStr)
  return date.isValid() ? date.format('DD. MMMM YYYY') : EMDASH
}

/**
 * Returns a string representing the date displying month name ('DD. MMMM YYYY')
 * @param date Date as string
 * @returns date string with format 'DD. MMMM YYYY'
 */
export const formatDateWithMonthName = (
  date: Date | null | undefined
): string => {
  if (!date) return EMDASH
  const d = dayjs(date)
  return d.isValid() ? d.format('D. MMMM YYYY') : EMDASH
}

/**
 * Returns a string representing the date displying month number ('DD.MM.YYYY')
 * @param date Date as string
 * @returns date string with format 'DD.MM.YYYY'
 */
export const formatDate = (date: Date | null | undefined): string => {
  if (!date) return EMDASH
  const d = dayjs(date)
  return d.isValid() ? d.format('DD.MM.YYYY') : EMDASH
}

/**
 * Returns a string representing the date using month number ('DD. MM YYYY')
 * @param dateStr Date as string
 * @returns date string with format 'DD. MM YYYY'
 */
export const formatDateFromString = (
  dateStr: string | null | undefined
): string => {
  if (!dateStr) return EMDASH
  const date = dayjs(dateStr)
  return date.isValid() ? date.format('DD.MM.YYYY') : EMDASH
}

export const harDeltakerlisteDeltakelsesmengde = (arg: {
  // Delmengde av deltakerliste-typen
  tiltakskode: TiltakskodeResponse
  erEnkeltplass: boolean
}) =>
  harDeltakelsesmengde({
    tiltakskode: arg.tiltakskode.kode,
    erEnkeltplass: arg.erEnkeltplass
  })

export const harDeltakelsesmengde = ({
  tiltakskode,
  erEnkeltplass
}: {
  tiltakskode: Tiltakskode
  erEnkeltplass: boolean
}) =>
  tiltakskode === Tiltakskode.ARBEIDSFORBEREDENDE_TRENING ||
  tiltakskode === Tiltakskode.VARIG_TILRETTELAGT_ARBEID_SKJERMET ||
  erEnkeltplass

export const logError = (message: string, ...args: unknown[]) => {
  console.error(`AMT_LOGS: ${message}`, args)
}

export const logServerError = (
  message: string,
  responseStatus: number,
  context?: { deltakerlisteId?: string }
) => {
  if (responseStatus >= 500) {
    if (context?.deltakerlisteId) {
      logError(message, responseStatus, {
        deltakerlisteId: context.deltakerlisteId
      })
    } else {
      logError(message, responseStatus)
    }
  }
}

export const NOK_FORMATTER = new Intl.NumberFormat('nb-NO')

export const beregnEstimertTotalsum = (
  prisinformasjon: Prisinformasjon | null | undefined
) => {
  if (
    !prisinformasjon ||
    prisinformasjon.type !== PrisinformasjonType.Tilskudd
  ) {
    return 0
  }

  let sum = 0
  for (const item of prisinformasjon.tilskudd) {
    sum += item.pris ?? 0
  }

  return sum
}

export const haveSameContents = (list1: unknown[], list2: unknown[]) =>
  list1.length === list2.length &&
  [...new Set([...list1, ...list2])].every(
    (v) =>
      list1.filter((e) => e === v).length ===
      list2.filter((e) => e === v).length
  )

export const fjernUgyldigeTegn = (str: string) => {
  const ugyldigeTegnRegex = /[^a-zA-ZæøåÆØÅ0-9 \s.,@<>'`!"#$%&\/()\\=?*;:§_-]/g

  const cleanText = str.replace(
    new RegExp(
      // NBSP, Narrow NBSP, ZWNBSP, Word Joiner, Zero-width space, ZWNJ, ZWJ
      '[\\u00A0\\u202F\\uFEFF\\u2060\\u200B\\u200C\\u200D]|' +
        ugyldigeTegnRegex.source,
      'g'
    ),
    (match) => {
      // NBSP (NonBreakingSace)og, Narrow NBSP
      if (match === '\u00A0' || match === '\u202F') return ' '
      return '' // Fjern alle andre tegn
    }
  )

  return cleanText
}

export const kanDeleDeltakerMedArrangorForVurdering = (
  pameldingstype: Pameldingstype,
  tiltakskode: Tiltakskode,
  erEnkeltplass: boolean
) => {
  return (
    pameldingstype === Pameldingstype.TRENGER_GODKJENNING &&
    !erEnkeltplass &&
    (tiltakskode === Tiltakskode.JOBBKLUBB ||
      tiltakskode === Tiltakskode.GRUPPE_ARBEIDSMARKEDSOPPLAERING ||
      tiltakskode === Tiltakskode.GRUPPE_FAG_OG_YRKESOPPLAERING ||
      tiltakskode === Tiltakskode.ARBEIDSMARKEDSOPPLAERING ||
      tiltakskode === Tiltakskode.FAG_OG_YRKESOPPLAERING ||
      tiltakskode ===
        Tiltakskode.NORSKOPPLAERING_GRUNNLEGGENDE_FERDIGHETER_FOV ||
      tiltakskode === Tiltakskode.STUDIESPESIALISERING ||
      tiltakskode === Tiltakskode.HOYERE_YRKESFAGLIG_UTDANNING)
  )
}

export const erOpplaringstiltak = (tiltakskode: Tiltakskode) =>
  [
    Tiltakskode.GRUPPE_ARBEIDSMARKEDSOPPLAERING,
    Tiltakskode.GRUPPE_FAG_OG_YRKESOPPLAERING,
    Tiltakskode.ARBEIDSMARKEDSOPPLAERING,
    Tiltakskode.NORSKOPPLAERING_GRUNNLEGGENDE_FERDIGHETER_FOV,
    Tiltakskode.STUDIESPESIALISERING,
    Tiltakskode.FAG_OG_YRKESOPPLAERING,
    Tiltakskode.HOYERE_YRKESFAGLIG_UTDANNING,
    Tiltakskode.HOYERE_UTDANNING,
    Tiltakskode.ENKELTPLASS_ARBEIDSMARKEDSOPPLAERING,
    Tiltakskode.ENKELTPLASS_FAG_OG_YRKESOPPLAERING
  ].includes(tiltakskode)

export const harInnhold = (tiltakskode: Tiltakskode) =>
  tiltakskode !== Tiltakskode.DIGITALT_OPPFOLGINGSTILTAK &&
  tiltakskode !== Tiltakskode.JOBBKLUBB

export const harBakgrunnsinfo = (tiltakskode: Tiltakskode) =>
  !erOpplaringstiltak(tiltakskode) &&
  tiltakskode !== Tiltakskode.DIGITALT_OPPFOLGINGSTILTAK &&
  tiltakskode !== Tiltakskode.JOBBKLUBB

export const harFellesOppstart = (oppstartstype: Oppstartstype | null) =>
  oppstartstype === Oppstartstype.FELLES

export const harLopendeOppstart = (oppstartstype: Oppstartstype | null) =>
  oppstartstype === Oppstartstype.LOPENDE

/**
 * Sier om tiltaket bruker avsluttende status: Fullført / Avbrutt.
 */
export const harKursAvslutning = (
  oppstartstype: Oppstartstype | null,
  tiltakskode: Tiltakskode
) => {
  return harFellesOppstart(oppstartstype) || erOpplaringstiltak(tiltakskode)
}

export const skalMeldePaaDirekte = (pameldingstype: Pameldingstype) =>
  pameldingstype === Pameldingstype.DIREKTE_VEDTAK

export const kreverGodkjenningForPamelding = (pameldingstype: Pameldingstype) =>
  pameldingstype === Pameldingstype.TRENGER_GODKJENNING

export const getDeltakerStatusAarsakTypeText = (
  type: DeltakerStatusAarsakType
) => {
  switch (type) {
    case DeltakerStatusAarsakType.ANNET:
      return 'Annet - fyll ut'
    case DeltakerStatusAarsakType.FATT_JOBB:
      return 'Fått jobb'
    case DeltakerStatusAarsakType.IKKE_MOTT:
      return 'Møter ikke opp'
    case DeltakerStatusAarsakType.SYK:
      return 'Syk'
    case DeltakerStatusAarsakType.TRENGER_ANNEN_STOTTE:
      return 'Trenger annen hjelp og støtte'
    case DeltakerStatusAarsakType.UTDANNING:
      return 'Utdanning'
    case DeltakerStatusAarsakType.SAMARBEIDET_MED_ARRANGOREN_ER_AVBRUTT:
      return 'Samarbeidet med arrangøren er avbrutt'
    case DeltakerStatusAarsakType.FIKK_IKKE_PLASS:
      return 'Fikk ikke plass'
    case DeltakerStatusAarsakType.KURS_FULLT:
      return 'Kurset er fullt'
    case DeltakerStatusAarsakType.KRAV_IKKE_OPPFYLT:
      return 'Krav for deltakelse er ikke oppfylt'
    case DeltakerStatusAarsakType.AVLYST_KONTRAKT:
      return 'Avlyst kontrakt'
  }
}
