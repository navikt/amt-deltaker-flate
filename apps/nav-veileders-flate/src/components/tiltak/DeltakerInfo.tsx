import { Alert, BodyShort, Heading, Label } from '@navikt/ds-react'
import {
  Bakgrunnsinformasjon,
  DeltakelseInnhold,
  DeltakelsesmengdeInfo,
  DeltakerStatusInfoTekst,
  DeltakerStatusTag,
  DeltakerStatusType,
  DialogLenke,
  EMDASH,
  formatDate,
  getDeltakerStatusAarsakText,
  HvaDelesMedArrangor,
  kanDeleDeltakerMedArrangorForVurdering,
  OmKurset,
  Oppmotested,
  PrisOgBetaling,
  SeEndringer,
  UKJENT_ARRANGOR,
  VedtakOgKlage
} from 'deltaker-flate-common'
import { getHistorikk } from '../../api/api.ts'
import { DIALOG_URL } from '../../utils/environment-utils.ts'
import { useDeltakerContext } from './DeltakerContext.tsx'
import { AktiveForslag } from './forslag/AktiveForslag.tsx'
import { PrisinformasjonTilGodkjenning } from './forslag/PrisinformasjonTilGodkjenning.tsx'

interface Props {
  className: string
}

export const DeltakerInfo = ({ className }: Props) => {
  const { deltaker } = useDeltakerContext()
  const arrangorNavn = deltaker.deltakerliste.arrangor?.navn ?? UKJENT_ARRANGOR
  const tiltakOgStedTekst =
    deltaker.deltakerliste.visningsnavn.tiltakHosArrangorTittel

  const skalViseDato =
    deltaker.startdato &&
    deltaker.status.type !== DeltakerStatusType.IKKE_AKTUELL &&
    deltaker.status.type !== DeltakerStatusType.AVBRUTT_UTKAST &&
    deltaker.status.type !== DeltakerStatusType.VENTELISTE

  let dato = EMDASH
  if (deltaker.startdato && deltaker.sluttdato) {
    dato = `${formatDate(deltaker.startdato)} - ${formatDate(deltaker.sluttdato)}`
  } else if (deltaker.startdato) {
    dato = formatDate(deltaker.startdato)
  }

  const { tiltakskode } = deltaker.deltakerliste
  const visDeltMedArrangor =
    deltaker.erManueltDeltMedArrangor &&
    kanDeleDeltakerMedArrangorForVurdering(
      deltaker.deltakerliste.pameldingstype,
      tiltakskode.kode,
      deltaker.deltakerliste.erEnkeltplass
    ) &&
    (deltaker.status.type === DeltakerStatusType.SOKT_INN ||
      deltaker.status.type === DeltakerStatusType.VURDERES)

  return (
    <div
      className={`bg-(--ax-bg-default) rounded-(--ax-radius-8) mb-8 px-12 py-4 max-ax-md:px-4 ${className}`}
    >
      <Heading level="1" size="large">
        {tiltakOgStedTekst}
      </Heading>

      <div className="flex gap-2 mt-8" aria-atomic>
        <Label>Status:</Label>
        <DeltakerStatusTag statusType={deltaker.status.type} />
      </div>
      {deltaker.status.aarsak && (
        <div className="flex gap-2 mt-4" aria-atomic>
          <Label>Årsak:</Label>
          <BodyShort as="span" size="small" className="whitespace-pre-wrap">
            {getDeltakerStatusAarsakText(deltaker.status.aarsak)}
          </BodyShort>
        </div>
      )}

      <DeltakerStatusInfoTekst
        tiltakskode={deltaker.deltakerliste.tiltakskode}
        tiltaketsStartDato={deltaker.deltakerliste.startdato}
        statusType={deltaker.status.type}
        arrangorNavn={arrangorNavn}
        oppstartsdato={deltaker.startdato}
        pameldingstype={deltaker.deltakerliste.pameldingstype}
        oppstartstype={deltaker.deltakerliste.oppstartstype}
        erEnkeltplass={deltaker.deltakerliste.erEnkeltplass}
        tiltakHosArrangorIngressTekst={
          deltaker.deltakerliste.visningsnavn.tiltakHosArrangorIngressTekst
        }
      />

      {skalViseDato && (
        <div className="flex gap-2 mt-4">
          <Label>
            {deltaker.startdato && !deltaker.sluttdato
              ? 'Oppstartsdato:'
              : 'Dato:'}
          </Label>
          <BodyShort size="small">{dato}</BodyShort>
        </div>
      )}

      {visDeltMedArrangor && (
        <Alert variant="info" size="small" className="mt-4">
          Informasjon er delt med arrangør for vurdering.
        </Alert>
      )}

      <OmKurset
        tiltakskode={tiltakskode.kode}
        statusType={deltaker.status.type}
        oppstartstype={deltaker.deltakerliste.oppstartstype}
        pameldingstype={deltaker.deltakerliste.pameldingstype}
        erEnkeltplass={deltaker.deltakerliste.erEnkeltplass}
        startdato={deltaker.deltakerliste.startdato}
        sluttdato={deltaker.deltakerliste.sluttdato}
        headingLevel={2}
        className="mt-8"
      />

      <Oppmotested
        oppmoteSted={deltaker.deltakerliste.oppmoteSted}
        statusType={deltaker.status.type}
        className="mt-4"
      />

      <AktiveForslag className="mt-8" forslag={deltaker.forslag} />

      {deltaker.deltakerliste.prisinformasjonTilGodkjenning && (
        <PrisinformasjonTilGodkjenning
          className="mt-8"
          prisinformasjonTilGodkjenning={
            deltaker.deltakerliste.prisinformasjonTilGodkjenning
          }
        />
      )}

      <DeltakelseInnhold
        tiltakskode={tiltakskode.kode}
        deltakelsesinnhold={deltaker.deltakelsesinnhold}
        opplaringKategoriseringValg={
          deltaker.deltakerliste.opplaringKategoriseringValg
        }
        heading={
          <Heading level="2" size="medium" className="mt-8">
            Dette er innholdet
          </Heading>
        }
      />

      <PrisOgBetaling
        prisinformasjon={deltaker.deltakerliste.prisinformasjon}
        visBegrunnelse={false}
        headinglevel="2"
        className="mt-8"
      />

      <Bakgrunnsinformasjon
        bakgrunnsinformasjon={deltaker.bakgrunnsinformasjon}
        headinglevel="2"
        className="mt-8"
      />

      <DeltakelsesmengdeInfo
        className="mt-8"
        tiltakskode={deltaker.deltakerliste.tiltakskode.kode}
        deltakelsesprosent={deltaker.deltakelsesprosent}
        dagerPerUke={deltaker.dagerPerUke}
        erEnkeltplass={deltaker.deltakerliste.erEnkeltplass}
        nesteDeltakelsesmengde={
          deltaker.deltakelsesmengder?.nesteDeltakelsesmengde
        }
      />

      <SeEndringer
        className="mt-8"
        tiltakskode={tiltakskode.kode}
        erEnkeltplass={deltaker.deltakerliste.erEnkeltplass}
        deltakerId={deltaker.deltakerId}
        fetchHistorikk={getHistorikk}
      />

      <DialogLenke dialogUrl={DIALOG_URL} className="mt-8" />

      <VedtakOgKlage
        statusType={deltaker.status.type}
        statusDato={deltaker.status.opprettet}
        tiltakskode={tiltakskode.kode}
        oppstartstype={deltaker.deltakerliste.oppstartstype}
        vedtaksinformasjon={deltaker.vedtaksinformasjon}
        importertFraArena={deltaker.importertFraArena}
      />

      <HvaDelesMedArrangor
        arrangorNavn={arrangorNavn}
        adresseDelesMedArrangor={deltaker.adresseDelesMedArrangor}
        tiltakskode={tiltakskode.kode}
        statusType={deltaker.status.type}
        oppstartstype={deltaker.deltakerliste.oppstartstype}
        pameldingstype={deltaker.deltakerliste.pameldingstype}
        className="mt-8"
        erEnkeltplass={deltaker.deltakerliste.erEnkeltplass}
      />
    </div>
  )
}
