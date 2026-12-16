import { UNSAFE_Combobox } from '@navikt/ds-react'
import { useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useAppContext } from '../../../AppContext'
import { ArrangorEnhetResponse } from '../../../api/data/arrangorSok'
import {
  ARRANGOR_SOK_MAX_TEGN,
  useSokBrregUnderenhet
} from '../../../hooks/useSokBrregUnderenhet'
import { PameldingEnkeltplassFormValues } from '../../../model/PameldingEnkeltplassFormValues'
import { usePameldingFormContext } from '../PameldingFormContext'
import { useDeltakerContext } from '../../tiltak/DeltakerContext'

export const ArrangorValg = () => {
  const { enhetId } = useAppContext()
  const { disabled } = usePameldingFormContext()
  const { deltaker } = useDeltakerContext()
  const [sokArrangor, setSokArrangor] = useState('')

  const {
    control,
    setValue,
    formState: { errors }
  } = useFormContext<PameldingEnkeltplassFormValues>()

  const { data: brregVirksomheter = [] } = useSokBrregUnderenhet(
    sokArrangor,
    enhetId
  )
  const arrangorUnderenhetOptions = getArrangorOptions(brregVirksomheter)

  const getSelectedOptions = (fieldValue: string | undefined) => {
    if (!fieldValue) return []
    const fromSearch = arrangorUnderenhetOptions.find(
      (v) => v.value === fieldValue
    )
    if (fromSearch) return [fromSearch]

    const initArrangorOption = deltaker.deltakerliste.arrangor
      ? getArrangorOptions([deltaker.deltakerliste.arrangor])[0]
      : undefined

    if (initArrangorOption && fieldValue === initArrangorOption.value)
      return [initArrangorOption]
    return []
  }

  return (
    <div>
      <Controller
        control={control}
        name="arrangorUnderenhet"
        render={({ field }) => (
          <UNSAFE_Combobox
            id="arrangorUnderenhet"
            label="Tiltaksarrangør - underenhet"
            description="Søk etter navn eller organisasjonsnummer på underenheten"
            selectedOptions={getSelectedOptions(field.value)}
            ref={field.ref}
            size="small"
            maxLength={ARRANGOR_SOK_MAX_TEGN}
            onChange={setSokArrangor}
            error={errors.arrangorUnderenhet?.message}
            filteredOptions={arrangorUnderenhetOptions}
            options={arrangorUnderenhetOptions}
            disabled={disabled}
            onToggleSelected={(option, isSelected) => {
              field.onChange(isSelected ? option : '')
              setValue(
                'arrangorNavn',
                isSelected
                  ? brregVirksomheter.find(
                      (virksomhet) => virksomhet.organisasjonsnummer === option
                    )?.navn
                  : undefined
              )
            }}
          />
        )}
      />
    </div>
  )
}

const getArrangorOptions = (enheter: ArrangorEnhetResponse) =>
  enheter
    .sort((a, b) => a.navn.localeCompare(b.navn))
    .map((virksomhet) => ({
      value: virksomhet.organisasjonsnummer,
      label: `${virksomhet.navn} - ${virksomhet.organisasjonsnummer}`
    }))
