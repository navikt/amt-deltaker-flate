import dayjs from 'dayjs'
import {
  DeltakelsesmengdeForslag,
  Forslag,
  ForslagEndring,
  ForslagEndringType
} from 'deltaker-flate-common'
import { DeltakerResponse } from '../../../../api/data/deltaker.ts'
import { formatDateToDtoStr } from '../../../../utils/utils.ts'

export const GYLDIG_FRA_FEIL_FOR_STARTDATO =
  'Datoen kan ikke velges fordi den er før deltakers startsdato'
export const GYLDIG_FRA_FEIL_ETTER_SLUTTDATO =
  'Datoen kan ikke velges fordi den er etter deltakers sluttdato'
export const GYLDIG_FRA_FEIL_PAAKREVD =
  'Du må velge en dato for når deltakelsesmengden skal gjelde fra'

export interface EndreDeltakelsesmengdeModalProps {
  deltaker: DeltakerResponse
  open: boolean
  forslag: Forslag | null
  onClose: () => void
  onSuccess: (oppdatertDeltaker: DeltakerResponse | null) => void
}

function isDeltakelsesmengde(
  endring: ForslagEndring
): endring is DeltakelsesmengdeForslag {
  return endring.type === ForslagEndringType.Deltakelsesmengde
}

export const getGyldigFraError = (
  gyldigFra: Date | undefined,
  deltaker: DeltakerResponse
) => {
  if (gyldigFra === undefined) return GYLDIG_FRA_FEIL_PAAKREVD
  if (
    deltaker.startdato &&
    dayjs(gyldigFra).isBefore(dayjs(deltaker.startdato), 'day')
  ) {
    return GYLDIG_FRA_FEIL_FOR_STARTDATO
  }
  if (
    deltaker.sluttdato &&
    dayjs(gyldigFra).isAfter(dayjs(deltaker.sluttdato), 'day')
  ) {
    return GYLDIG_FRA_FEIL_ETTER_SLUTTDATO
  }
  return undefined
}

export function getMengde(deltaker: DeltakerResponse, forslag: Forslag | null) {
  const defaultGyldigFra = dayjs().isAfter(deltaker.sluttdato)
    ? dayjs(deltaker.sluttdato).toDate()
    : deltaker.startdato && dayjs().isBefore(deltaker.startdato)
      ? dayjs(deltaker.startdato).toDate()
      : dayjs().toDate()
  if (forslag === null)
    return {
      deltakelsesprosent: deltaker.deltakelsesprosent,
      dagerPerUke: deltaker.dagerPerUke,
      gyldigFra: defaultGyldigFra
    }
  if (isDeltakelsesmengde(forslag.endring)) {
    return {
      deltakelsesprosent: forslag.endring.deltakelsesprosent,
      dagerPerUke: forslag.endring.dagerPerUke,
      gyldigFra: forslag.endring.gyldigFra ?? defaultGyldigFra
    }
  } else {
    throw new Error(
      `Kan ikke behandle forslag av type ${forslag.endring.type} som deltakelsesmengde`
    )
  }
}

type SisteDeltakelsesmengde = NonNullable<
  DeltakerResponse['deltakelsesmengder']
>['sisteDeltakelsesmengde']

export function harEndringSidenSisteDeltakelsesmengde(
  deltaker: DeltakerResponse,
  gyldigFra: Date,
  erMengdeEndret: (siste: SisteDeltakelsesmengde) => boolean
) {
  if (deltaker.deltakelsesmengder === null) {
    return true
  }
  const siste = deltaker.deltakelsesmengder.sisteDeltakelsesmengde

  if (erMengdeEndret(siste)) {
    return true
  }

  return dayjs(gyldigFra)
    .startOf('day')
    .isBefore(dayjs(siste.gyldigFra).startOf('day'))
}

export function lagFellesDeltakelsesmengdeBodyFelter(
  gyldigFra: Date,
  begrunnelse: string | null | undefined,
  forslagId: string | null | undefined
) {
  return {
    gyldigFra: formatDateToDtoStr(gyldigFra),
    begrunnelse: begrunnelse ?? null,
    forslagId: forslagId ?? null
  }
}
