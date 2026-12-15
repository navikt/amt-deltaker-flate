import { describe, expect, it } from 'vitest'
import {
  DeltakerStatusType,
  Oppstartstype,
  Tiltakskode
} from '../model/deltaker'
import { extractText } from './test-utils'
import { VedtakInfo } from './VedtakInfo'

describe('VedtakInfo', () => {
  it('viser statusdato som vedtaksdato når status er Ikke aktuell ved løpende oppstart', () => {
    const statusDato = new Date(2026, 2, 15)
    const resultat = VedtakInfo({
      statusDato,
      statusType: DeltakerStatusType.IKKE_AKTUELL,
      oppstartstype: Oppstartstype.LOPENDE,
      tiltakskode: Tiltakskode.OPPFOLGING,
      vedtaksinformasjon: {
        fattet: null,
        fattetAvNav: true,
        opprettet: statusDato,
        opprettetAv: 'Navn',
        sistEndret: statusDato,
        sistEndretAv: 'Navn',
        sistEndretAvEnhet: null
      },
      importertFraArena: null,
      className: ''
    })
    const tekst = extractText(resultat).join(' ')

    expect(tekst).toContain('Vedtak fattet: 15.03.2026.')
  })
})
