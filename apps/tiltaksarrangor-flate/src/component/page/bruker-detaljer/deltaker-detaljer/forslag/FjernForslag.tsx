import { TrashIcon } from '@navikt/aksel-icons'
import { Button, Dialog, LocalAlert } from '@navikt/ds-react'
import { ForslagHandlinger } from 'deltaker-flate-common'
import { useRef, useState } from 'react'
import { tilbakekallForslag } from '../../../../../api/forslag-api'
import {
  isPending,
  isRejected,
  isResolved,
  usePromise
} from '../../../../../utils/use-promise'
import styles from './AktivtForslagPanel.module.scss'

export interface Props {
  forslagId: string
  deltakerId: string
  onTilbakekalt: (forslagId: string) => void
}

export const FjernForslag = ({
  forslagId,
  deltakerId,
  onTilbakekalt
}: Props) => {
  const tilbakekallPromise = usePromise<void>()
  const [tilbakekallDialogOpen, setTilbakekallDialogOpen] = useState(false)
  // Ref-en låser handlingen umiddelbart, før React rekker å vise loading.
  // Låsen frigjøres i finally, slik at brukeren kan prøve igjen etter feil.
  const tilbakekallingUnderveisRef = useRef(false)

  const handleClick = () => {
    if (tilbakekallingUnderveisRef.current || isResolved(tilbakekallPromise))
      return
    tilbakekallingUnderveisRef.current = true
    tilbakekallPromise.reset()

    tilbakekallPromise.setPromise(
      tilbakekallForslag(deltakerId, forslagId)
        .then(() => {
          setTilbakekallDialogOpen(false)
          onTilbakekalt(forslagId)
        })
        .finally(() => {
          tilbakekallingUnderveisRef.current = false
        })
    )
  }

  return (
    <ForslagHandlinger>
      <Dialog
        open={tilbakekallDialogOpen}
        onOpenChange={(open) => {
          if (tilbakekallingUnderveisRef.current) return
          if (open) tilbakekallPromise.reset()
          setTilbakekallDialogOpen(open)
        }}
      >
        <div className={styles.marker_som_lest_knapp_wrapper}>
          <Dialog.Trigger>
            <Button
              icon={<TrashIcon aria-hidden />}
              variant="secondary"
              size="small"
              disabled={isResolved(tilbakekallPromise)}
            >
              Tilbakekall forslaget
            </Button>
          </Dialog.Trigger>
        </div>
        <Dialog.Popup
          width="small"
          role="alertdialog"
          closeOnOutsideClick={false}
        >
          <Dialog.Header withClosebutton={false}>
            <Dialog.Title>Tilbakekall forslag</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>
              Er du helt sikker på at du vil tilbakekalle forslaget?
            </Dialog.Description>

            {isRejected(tilbakekallPromise) && (
              <LocalAlert
                status="error"
                className="mt-4"
                role="alert"
                size="small"
              >
                <LocalAlert.Header>
                  <LocalAlert.Title>
                    Kunne ikke tilbakekalle forslaget. Prøv igjen senere.
                  </LocalAlert.Title>
                  <LocalAlert.CloseButton
                    onClick={() => alert('Lukket alert')}
                  />
                </LocalAlert.Header>
              </LocalAlert>
            )}
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.CloseTrigger>
              <Button
                variant="secondary"
                data-color="neutral"
                size="small"
                disabled={isPending(tilbakekallPromise)}
              >
                Nei, avbryt
              </Button>
            </Dialog.CloseTrigger>
            <Button
              variant="primary"
              data-color="danger"
              size="small"
              loading={isPending(tilbakekallPromise)}
              onClick={handleClick}
            >
              Ja, tilbakekall
            </Button>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>
    </ForslagHandlinger>
  )
}
