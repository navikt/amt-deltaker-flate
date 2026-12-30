import type { Tiltakskode } from '../../model/deltaker'
import type { DeltakerEndring, Endring } from '../../model/deltakerHistorikk'
import { EndringType } from '../../model/deltakerHistorikk'
import { HistorikkOpplaringGodkjent } from './HistorikkOpplaringGodkjent'
import { HistorikkPrisOgBetalingGodkjent } from './HistorikkPrisOgBetalingGodkjent'

type GodkjentPrisinfo = Extract<
  Endring,
  {
    type:
      | EndringType.GodkjennPrisinfoHovedvedtak
      | EndringType.GodkjennPrisinfoEndringsvedtak
  }
>

interface Props {
  deltakerEndring: DeltakerEndring
  godkjenning: GodkjentPrisinfo
  tiltakskode: Tiltakskode
}

export const HistorikkEnkeltplassOkonomiGodkjent = ({
  deltakerEndring,
  godkjenning,
  tiltakskode
}: Props) => {
  if (godkjenning.type === EndringType.GodkjennPrisinfoHovedvedtak) {
    return (
      <HistorikkOpplaringGodkjent
        deltakerEndring={deltakerEndring}
        godkjenning={godkjenning}
        tiltakskode={tiltakskode}
      />
    )
  }

  return (
    <HistorikkPrisOgBetalingGodkjent
      deltakerEndring={deltakerEndring}
      godkjenning={godkjenning}
    />
  )
}
