import { Alert, BodyShort, Detail, Heading, LinkCard } from '@navikt/ds-react'
import {
  DeltakerStatusType,
  erOpplaringstiltak,
  formatDate
} from 'deltaker-flate-common'
import {
  TILTAKSGJENNOMFORING_LINK,
  useModiaLink
} from '../../hooks/useModiaLink.ts'
import { getEndreDeltakelsesValg } from '../../utils/endreDeltakelse.ts'
import {
  DeltakerlisteStatusTag,
  visDeltakerlisteStatus
} from './DeltakerlisteStatusTag.tsx'
import { EndreDeltakelseKnapp } from './EndreDeltakelseKnapp.tsx'
import { useDeltakerContext } from './DeltakerContext.tsx'

const statuserMedLopenummer = [
  DeltakerStatusType.SOKT_INN,
  DeltakerStatusType.VURDERES,
  DeltakerStatusType.VENTER_PA_OPPSTART,
  DeltakerStatusType.DELTAR,
  DeltakerStatusType.HAR_SLUTTET,
  DeltakerStatusType.IKKE_AKTUELL,
  DeltakerStatusType.FEILREGISTRERT,
  DeltakerStatusType.VENTELISTE,
  DeltakerStatusType.AVBRUTT,
  DeltakerStatusType.FULLFORT
]

interface Props {
  className: string
}

export const ForNavAnsatt = ({ className }: Props) => {
  const { deltaker } = useDeltakerContext()
  const deltakerlisteId = deltaker.deltakerliste.deltakerlisteId
  const { doRedirect } = useModiaLink()
  const kanEndres = getEndreDeltakelsesValg(deltaker).length > 0
  const lopenummer = deltaker.deltakerliste.lopenummer
  const visLopenummer =
    deltaker.deltakerliste.erEnkeltplass &&
    erOpplaringstiltak(deltaker.deltakerliste.tiltakskode.kode) &&
    statuserMedLopenummer.includes(deltaker.status.type) &&
    lopenummer

  return (
    <div
      className={`bg-(--ax-bg-default) p-4 h-fit ${className} flex flex-col`}
    >
      <Heading level="2" size="medium" className="mb-4 ">
        For Nav-ansatt
      </Heading>
      {visLopenummer && (
        <BodyShort size="small" className="mb-4 whitespace-nowrap">
          Løpenummer: {lopenummer}
        </BodyShort>
      )}
      {kanEndres ? (
        <EndreDeltakelseKnapp />
      ) : (
        <Alert inline variant="info">
          Deltakelsen kan ikke endres
        </Alert>
      )}

      {!deltaker.deltakerliste.erEnkeltplass && (
        <LinkCard
          onClick={(event) => {
            event.preventDefault()
            doRedirect(`${TILTAKSGJENNOMFORING_LINK}/${deltakerlisteId}`)
          }}
          className="mt-4 ax-xl:max-w-125"
          data-color="accent"
        >
          <LinkCard.Title>
            <LinkCard.Anchor
              href={`${TILTAKSGJENNOMFORING_LINK}/${deltakerlisteId}`}
            >
              Gå til tiltaks&shy;gjennomføringen
            </LinkCard.Anchor>
          </LinkCard.Title>
          <LinkCard.Description>
            <BodyShort size="small">
              {deltaker.deltakerliste.visningsnavn.tiltakHosArrangorTittel}
            </BodyShort>
            <Detail textColor="subtle" className="mb-1">
              {deltaker.deltakerliste.deltakerlisteNavn}
            </Detail>
            <BodyShort size="small">
              {formatDate(deltaker.deltakerliste.startdato)} -{' '}
              {formatDate(deltaker.deltakerliste.sluttdato)}
            </BodyShort>
          </LinkCard.Description>

          {visDeltakerlisteStatus(deltaker.deltakerliste.status) && (
            <LinkCard.Footer>
              <DeltakerlisteStatusTag status={deltaker.deltakerliste.status} />
            </LinkCard.Footer>
          )}
        </LinkCard>
      )}
    </div>
  )
}
