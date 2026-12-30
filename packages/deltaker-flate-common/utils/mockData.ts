import dayjs from 'dayjs'
import nb from 'dayjs/locale/nb'
import { v4 as uuidv4 } from 'uuid'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import {
  DeltakerStatusAarsakType,
  DeltakerStatusType,
  Oppstartstype,
  Tiltakskode,
  Vurderingstype
} from '../model/deltaker'
import {
  ArrangorEndringsType,
  DeltakerHistorikkListe,
  EndrePrisinfoStatus,
  EndringType,
  TiltakskoordinatorEndringsType
} from '../model/deltakerHistorikk'
import {
  Forslag,
  ForslagEndring,
  ForslagEndringAarsakType,
  ForslagEndringType,
  ForslagStatusType,
  HistorikkType
} from '../model/forslag'
import { PrisinformasjonType } from '../model/prisinformasjon'

import { INNHOLD_TYPE_ANNET } from './constants'
import { lagOpplaringKategoriseringMockRespons } from './mockKodeverk.ts'
dayjs.locale(nb)
dayjs.extend(customParseFormat)

export const createMockAktivtForslag = (
  endring: ForslagEndring,
  begrunnelse?: string | null
): Forslag => {
  const b = begrunnelse === undefined ? 'Bgerunnelse' : begrunnelse

  return {
    type: HistorikkType.Forslag,
    id: uuidv4(),
    opprettet: dayjs().subtract(20, 'days').toDate(),
    begrunnelse: b,
    endring: endring,
    arrangorNavn: 'Muligheter As',
    status: {
      type: ForslagStatusType.VenterPaSvar
    }
  }
}

export const createHistorikk = (): DeltakerHistorikkListe => {
  return [
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreSluttarsak,
        aarsak: { type: DeltakerStatusAarsakType.IKKE_MOTT, beskrivelse: null },
        begrunnelse: null
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: null,
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.Sluttarsak,
          aarsak: {
            type: ForslagEndringAarsakType.IkkeMott
          }
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      id: uuidv4(),
      type: HistorikkType.Forslag,
      opprettet: dayjs().toDate(),
      begrunnelse: 'Har ikke møtt opp',
      arrangorNavn: 'Muligheter As',
      endring: {
        type: ForslagEndringType.IkkeAktuell,
        aarsak: {
          type: ForslagEndringAarsakType.IkkeMott
        }
      },
      status: {
        type: ForslagStatusType.Erstattet,
        erstattet: dayjs().toDate()
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreSluttdato,
        sluttdato: dayjs().toDate(),
        begrunnelse: null
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreStartdato,
        sluttdato: dayjs().toDate(),
        startdato: dayjs().toDate(),
        begrunnelse: null,
        pavirkerPris: false
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.Startdato,
          sluttdato: dayjs().add(4, 'month').toDate(),
          startdato: dayjs().add(1, 'month').toDate()
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreStartdato,
        sluttdato: null,
        startdato: dayjs().toDate(),
        begrunnelse: null,
        pavirkerPris: false
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.Startdato,
          sluttdato: null,
          startdato: dayjs().add(1, 'month').toDate()
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.ReaktiverDeltakelse,
        reaktivertDato: dayjs().toDate(),
        begrunnelse:
          'Det var en feil at deltakelsen ble satt til ikke aktuell, dette er nå rettet.'
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.AvsluttDeltakelse,
        aarsak: {
          type: DeltakerStatusAarsakType.FATT_JOBB,
          beskrivelse: null
        },
        sluttdato: dayjs().toDate(),
        begrunnelse: null,
        harFullfort: true,
        oppstartstype: Oppstartstype.LOPENDE
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.AvsluttDeltakelse,
          sluttdato: dayjs().add(1, 'month').toDate(),
          aarsak: {
            type: ForslagEndringAarsakType.FattJobb
          },
          harDeltatt: true
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.IkkeAktuell,
        aarsak: {
          type: DeltakerStatusAarsakType.FATT_JOBB,
          beskrivelse: null
        },
        begrunnelse: null
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.ForlengDeltakelse,
        sluttdato: dayjs().add(1, 'month').toDate(),
        begrunnelse: 'Forlenger fordi vi må',
        pavirkerPris: false
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.ForlengDeltakelse,
          sluttdato: dayjs().add(1, 'month').toDate()
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      id: uuidv4(),
      type: HistorikkType.Forslag,
      opprettet: dayjs().toDate(),
      begrunnelse: 'Trenger mer tid til hjelp',
      arrangorNavn: 'Muligheter As',
      endring: {
        type: ForslagEndringType.ForlengDeltakelse,
        sluttdato: dayjs().add(1, 'month').toDate()
      },
      status: {
        type: ForslagStatusType.Avvist,
        avvist: dayjs().toDate(),
        avvistAv: 'Navn Navnesen',
        avvistAvEnhet: 'Nav Fredrikstad',
        begrunnelseFraNav: 'Kan ikke forlenge så lenge'
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreDeltakelsesmengde,
        begrunnelse: 'Det er ok.',
        deltakelsesprosent: 80,
        dagerPerUke: 4,
        gyldigFra: dayjs().toDate(),
        pavirkerPris: false
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid til hjelp',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.Deltakelsesmengde,
          deltakelsesprosent: 80,
          dagerPerUke: 4,
          gyldigFra: dayjs().toDate()
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.EndringFraArrangor,
      id: uuidv4(),
      opprettet: dayjs().toDate(),
      arrangorNavn: 'Muligheter AS',
      endring: {
        type: ArrangorEndringsType.LeggTilOppstartsdato,
        startdato: dayjs().toDate(),
        sluttdato: dayjs().add(10, 'months').toDate()
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreBakgrunnsinformasjon,
        bakgrunnsinformasjon: ''
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.FjernOppstartsdato,
        begrunnelse: 'Fjerner oppstartsdato'
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(20, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Ikke helt klart ennå',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.FjernOppstartsdato
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreInnhold,
        ledetekst:
          'Arbeidsforberedende trening er et tilbud for deg som først ønsker å jobbe i et tilrettelagt arbeidsmiljø. Du får veiledning og støtte av en veileder. Sammen kartlegger dere hvordan din kompetanse, interesser og ferdigheter påvirker muligheten din til å jobbe.',
        innhold: [
          {
            tekst: 'Støtte til jobbsøking',
            innholdskode: 'type1',
            valgt: true,
            beskrivelse: null
          },
          {
            tekst: 'Karriereveiledning',
            innholdskode: 'type2',
            valgt: false,
            beskrivelse: null
          }
        ]
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Vedtak,
      fattet: dayjs().subtract(10, 'days').toDate(),
      bakgrunnsinformasjon: 'Bakgrunnsinformasjon',
      fattetAvNav: true,
      dagerPerUke: null,
      deltakelsesprosent: 100,
      deltakelsesinnhold: {
        ledetekst:
          'Du får tett oppfølging og støtte av en veileder. Sammen kartlegger dere hvordan din kompetanse, interesser og ferdigheter påvirker muligheten din til å jobbe.',
        innhold: [
          {
            tekst: 'Støtte til jobbsøking',
            innholdskode: 'type1',
            valgt: true,
            beskrivelse: null
          }
        ]
      },
      opprettetAv: 'Navn Navnesen',
      opprettetAvEnhet: 'Nav Fredrikstad',
      opprettet: dayjs().subtract(3, 'day').toDate()
    },
    {
      type: HistorikkType.ImportertFraArena,
      importertDato: dayjs().subtract(10, 'days').toDate(),
      dagerPerUke: null,
      deltakelsesprosent: 100,
      startdato: dayjs().subtract(3, 'day').toDate(),
      sluttdato: dayjs().add(3, 'day').toDate(),
      status: {
        id: '85a05446-7211-4bbc-88ad-970f7ef9fb04',
        type: DeltakerStatusType.DELTAR,
        aarsak: null,
        gyldigFra: dayjs().subtract(17, 'day').toDate(),
        gyldigTil: null,
        opprettet: dayjs().subtract(17, 'days').toDate()
      }
    }
  ]
}

export const lagHistorikkFellesOppstart = (): DeltakerHistorikkListe => {
  return [
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.GodkjennPrisinfoEndringsvedtak,
        prisinformasjon: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 25000,
          begrunnelse: 'Dette er en begrunnelse'
        }
      },
      endretAv: 'Bernt Besluttersen',
      endretAvEnhet: 'Nav Tiltak Oslo',
      endret: dayjs().subtract(3, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.GodkjennPrisinfoHovedvedtak,
        prisinformasjon: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 20000,
          begrunnelse: 'Begrunnelse ved vedtak'
        },
        vedtak: {
          type: HistorikkType.Vedtak,
          fattet: new Date('2026-10-15T12:00:00'),
          fattetAvNav: true,
          opprettetAv: 'Bernt Besluttersen',
          opprettetAvEnhet: 'Nav Tiltak Oslo',
          opprettet: new Date('2026-10-15T11:00:00'),
          startdato: new Date('2026-11-01'),
          sluttdato: new Date('2027-06-30'),
          deltakelsesinnhold: {
            ledetekst: null,
            innhold: [
              {
                tekst: 'Annet',
                innholdskode: INNHOLD_TYPE_ANNET,
                valgt: true,
                beskrivelse: 'Historisk opplæring'
              }
            ]
          },
          opplaringKategorisering: lagOpplaringKategoriseringMockRespons(),
          dagerPerUke: 3,
          deltakelsesprosent: 60,
          bakgrunnsinformasjon: 'Bakgrunn ved vedtak'
        }
      },
      endretAv: 'Bernt Besluttersen',
      endretAvEnhet: 'Nav Tiltak Oslo',
      endret: new Date('2026-10-15T11:59:59'),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndrePrisinfo,
        prisinfo: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 25000,
          begrunnelse: 'Dette er en begrunnelse'
        },
        begrunnelse: 'Dette er en begrunnelse',
        status: EndrePrisinfoStatus.TILBAKEKALT
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndrePrisinfo,
        prisinfo: {
          type: PrisinformasjonType.Anskaffelse,
          pris: 25000,
          begrunnelse: 'Dette er en begrunnelse'
        },
        begrunnelse: 'Dette er en begrunnelse',
        status: EndrePrisinfoStatus.ENDRET_DIREKTE
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(1, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.EndringFraTiltakskoordinator,
      endring: {
        type: TiltakskoordinatorEndringsType.Avslag,
        aarsak: {
          type: DeltakerStatusAarsakType.KURS_FULLT,
          beskrivelse: null
        },
        begrunnelse: 'For mange kandidater'
      },
      endret: dayjs().subtract(5, 'day').toDate(),
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad'
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreOpplaringKategorisering,
        opplaringKategoriseringValg: lagOpplaringKategoriseringMockRespons(),
        beskrivelse:
          'Deltakeren skal ta førerkort klasse B og C, og få opplæring i butikk- og salgsarbeid.',
        pavirkerPris: true
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Grunerløkka',
      endret: dayjs().subtract(3, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.ForlengDeltakelse,
        sluttdato: dayjs().add(1, 'month').toDate(),
        begrunnelse: 'Dette er en begrunnelse',
        pavirkerPris: true
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: null
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.EndreAvslutning,
        aarsak: null,
        begrunnelse: null,
        harFullfort: true,
        sluttdato: null
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.EndreAvslutning,
          aarsak: {
            type: ForslagEndringAarsakType.FattJobb
          },
          harDeltatt: true,
          harFullfort: false
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.Endring,
      endring: {
        type: EndringType.AvsluttDeltakelse,
        aarsak: {
          type: DeltakerStatusAarsakType.FATT_JOBB,
          beskrivelse: null
        },
        sluttdato: dayjs().toDate(),
        begrunnelse: null,
        harFullfort: false,
        oppstartstype: Oppstartstype.FELLES
      },
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad',
      endret: dayjs().subtract(2, 'day').toDate(),
      forslag: {
        id: uuidv4(),
        type: HistorikkType.Forslag,
        opprettet: dayjs().toDate(),
        begrunnelse: 'Trenger mer tid',
        arrangorNavn: 'Muligheter As',
        endring: {
          type: ForslagEndringType.AvsluttDeltakelse,
          sluttdato: dayjs().add(1, 'month').toDate(),
          aarsak: {
            type: ForslagEndringAarsakType.FattJobb
          },
          harDeltatt: true
        },
        status: {
          type: ForslagStatusType.Godkjent,
          godkjent: dayjs().toDate()
        }
      }
    },
    {
      type: HistorikkType.EndringFraTiltakskoordinator,
      endring: {
        type: TiltakskoordinatorEndringsType.TildelPlass
      },
      endret: dayjs().subtract(17, 'day').toDate(),
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad'
    },
    {
      type: HistorikkType.EndringFraTiltakskoordinator,
      endring: {
        type: TiltakskoordinatorEndringsType.SettPaaVenteliste
      },
      endret: dayjs().subtract(17, 'day').toDate(),
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad'
    },
    {
      type: HistorikkType.VurderingFraArrangor,
      vurderingstype: Vurderingstype.OPPFYLLER_IKKE_KRAVENE,
      begrunnelse: 'Oppfyller ikke kravene',
      opprettetDato: dayjs().subtract(17, 'day').toDate(),
      endretAv: 'Muligheter AS'
    },
    {
      type: HistorikkType.EndringFraTiltakskoordinator,
      endring: {
        type: TiltakskoordinatorEndringsType.DelMedArrangor
      },
      endret: dayjs().subtract(17, 'day').toDate(),
      endretAv: 'Navn Navnesen',
      endretAvEnhet: 'Nav Fredrikstad'
    },
    {
      type: HistorikkType.InnsokPaaFellesOppstart,
      innsokt: dayjs().subtract(10, 'days').toDate(),
      innsoktAv: 'Navn Navnesen',
      innsoktAvEnhet: 'Nav Fredrikstad',
      startdato: dayjs().add(2, 'months').toDate(),
      sluttdato: dayjs().add(10, 'months').toDate(),
      dagerPerUkeVedInnsok: 3,
      utkastDelt: dayjs().subtract(3, 'day').toDate(),
      utkastGodkjentAvNav: false,
      deltakelsesinnholdVedInnsok: null,
      prisinformasjonVedInnsok: {
        type: PrisinformasjonType.Anskaffelse,
        pris: 25000
      },
      opplaringKategorisering: lagOpplaringKategoriseringMockRespons()
    }
  ]
}

export const getLedetekst = (tiltakskode: Tiltakskode) => {
  switch (tiltakskode) {
    case Tiltakskode.ARBEIDSFORBEREDENDE_TRENING:
      return 'Arbeidsforberedende trening er et tilbud for deg som først ønsker å jobbe i et tilrettelagt arbeidsmiljø. Du får veiledning og støtte av en veileder. Sammen kartlegger dere hvordan din kompetanse, interesser og ferdigheter påvirker muligheten din til å jobbe.'
    case Tiltakskode.ARBEIDSRETTET_REHABILITERING:
      return 'Arbeidsrettet rehabilitering fokuserer på din helse og muligheter i arbeidslivet. Du får veiledning og støtte av en veileder. Sammen kartlegger dere hvordan din helse, kompetanse, interesser og ferdigheter påvirker muligheten din til å jobbe.'
    case Tiltakskode.AVKLARING:
      return 'Avklaring skal hjelpe deg med å se hva du kan jobbe med. Du har samtaler med en veileder. Sammen kartlegger dere hvordan kompetanse, opplevelser fra tidligere arbeidsplass, interesser og ferdigheter påvirker muligheten din til å jobbe.'
    case Tiltakskode.OPPFOLGING:
      return 'Du får tett oppfølging og støtte av en veileder. Sammen kartlegger dere hvordan din kompetanse, interesser og ferdigheter påvirker muligheten din til å jobbe.'
    case Tiltakskode.VARIG_TILRETTELAGT_ARBEID_SKJERMET:
      return 'Varig tilrettelagt arbeid er et tilbud for deg som får uføretrygd. Du jobber i en skjermet bedrift med arbeidsoppgaver som er tilpasset deg.'
    case Tiltakskode.TILRETTELAGT_ARBEID_ORDINAER:
      return 'Du får støtte og oppfølging av en veileder for å skaffe eller beholde en tilrettelagt jobb.'
    case Tiltakskode.DIGITALT_OPPFOLGINGSTILTAK:
    case Tiltakskode.JOBBKLUBB:
      return 'Du får oppfølging og støtte til jobbsøkingen. På kurset får du karriereveiledning, hjelp til å orientere deg på arbeidsmarkedet, skrive CV og jobbsøknad og trene på jobbintervju.'
    default:
      return null
  }
}

type TilgjengeligInnhold = {
  tekst: string
  innholdskode: string
}

export const getInnholdForTiltakskode = (
  tiltakskode: Tiltakskode
): TilgjengeligInnhold[] => {
  const annet = { tekst: 'Annet', innholdskode: INNHOLD_TYPE_ANNET }
  switch (tiltakskode) {
    case Tiltakskode.ARBEIDSFORBEREDENDE_TRENING:
      return [
        { tekst: 'Arbeidspraksis', innholdskode: 'arbeidspraksis' },
        { tekst: 'Karriereveiledning', innholdskode: 'karriereveiledning' },
        {
          tekst:
            'Kartlegge hvordan helsen din påvirker muligheten din til å jobbe',
          innholdskode: 'kartlegge-helse'
        },
        {
          tekst:
            'Kartlegge grunnleggende ferdigheter som språk og hvordan du leser, skriver, regner og bruker datamaskin',
          innholdskode: 'kartlegge-grunnleggende-ferdigheter'
        },
        {
          tekst: 'Veiledning i sosial mestring',
          innholdskode: 'veiledning-sosialt'
        },
        {
          tekst: 'Oppfølging på arbeidsplassen',
          innholdskode: 'oppfolging-arbeidsplassen'
        },
        {
          tekst: 'Hjelp til å tilpasse arbeidsoppgaver og arbeidsplassen',
          innholdskode: 'tilpasse-arbeidsoppgaver'
        },
        annet
      ]
    case Tiltakskode.ARBEIDSRETTET_REHABILITERING:
      return [
        { tekst: 'Arbeidsutprøving', innholdskode: 'arbeidsutprøving' },
        {
          tekst:
            'Kartlegge hvordan helsen din påvirker muligheten din til å jobbe',
          innholdskode: 'kartlegge-helse'
        },
        {
          tekst: 'Kartlegge dine forventninger til å jobbe',
          innholdskode: 'kartlegge-forventninger'
        },
        {
          tekst:
            'Kartlegge hvilken støtte og tilpasning du trenger på arbeidsplassen',
          innholdskode: 'kartlegge-arbeidsplassen'
        },
        {
          tekst: 'Veiledning om livsstil og kosthold',
          innholdskode: 'veiledning-livsstil'
        },
        {
          tekst: 'Motivasjons- og mestringsaktiviteter',
          innholdskode: 'motivasjon'
        },
        {
          tekst: 'Veiledning i sosial mestring',
          innholdskode: 'veiledning-sosialt'
        },
        {
          tekst: 'Individuelt treningsopplegg med veiledning',
          innholdskode: 'veiledning-trening'
        },
        {
          tekst: 'Oppfølging på arbeidsplassen',
          innholdskode: 'oppfolging-arbeidsplassen'
        },
        {
          tekst: 'Veiledning til arbeidsgiver',
          innholdskode: 'veiledning-arbeidsgiver'
        },
        {
          tekst: 'Hjelp til å tilpasse arbeidsoppgaver og arbeidsplassen',
          innholdskode: 'tilpasse-arbeidsoppgaver'
        },
        annet
      ]
    case Tiltakskode.AVKLARING:
      return [
        { tekst: 'Arbeidsutprøving', innholdskode: 'arbeidsutprøving' },
        { tekst: 'Karriereveiledning', innholdskode: 'karriereveiledning' },
        {
          tekst:
            'Kartlegge hvordan helsen din påvirker muligheten din til å jobbe',
          innholdskode: 'kartlegge-helse'
        },
        {
          tekst: 'Kartlegge dine forventninger til å jobbe',
          innholdskode: 'kartlegge-forventninger'
        },
        {
          tekst:
            'Kartlegge hvilken støtte og tilpasning du trenger på arbeidsplassen',
          innholdskode: 'kartlegge-arbeidsplassen'
        },
        {
          tekst:
            'Kartlegge hvilken støtte du trenger for å delta på et arbeidsmarkedstiltak',
          innholdskode: 'kartlegge-delta-tiltak'
        },
        {
          tekst:
            'Kartlegge grunnleggende ferdigheter som språk og hvordan du leser, skriver, regner og bruker datamaskin',
          innholdskode: 'kartlegge-grunnleggende-ferdigheter'
        },
        {
          tekst: 'Oppfølging på arbeidsplassen',
          innholdskode: 'oppfolging-arbeidsplassen'
        },
        {
          tekst: 'Veiledning til arbeidsgiver',
          innholdskode: 'veiledning-arbeidsgiver'
        },
        annet
      ]
    case Tiltakskode.OPPFOLGING:
      return [
        { tekst: 'Støtte til å søke jobber', innholdskode: 'jobbsoking' },
        { tekst: 'Arbeidspraksis', innholdskode: 'arbeidspraksis' },
        { tekst: 'Karriereveiledning', innholdskode: 'karriereveiledning' },
        {
          tekst:
            'Kartlegge hvordan helsen din påvirker muligheten din til å jobbe',
          innholdskode: 'kartlegge-helse'
        },
        {
          tekst: 'Kartlegge dine forventninger til å jobbe',
          innholdskode: 'kartlegge-forventninger'
        },
        {
          tekst:
            'Kartlegge hvilken støtte og tilpasning du trenger på arbeidsplassen',
          innholdskode: 'kartlegge-arbeidsplassen'
        },
        {
          tekst: 'Veiledning i sosial mestring',
          innholdskode: 'veiledning-sosialt'
        },
        {
          tekst: 'Oppfølging på arbeidsplassen',
          innholdskode: 'oppfolging-arbeidsplassen'
        },
        {
          tekst: 'Veiledning til arbeidsgiver',
          innholdskode: 'veiledning-arbeidsgiver'
        },
        {
          tekst: 'Hjelp til å tilpasse arbeidsoppgaver og arbeidsplassen',
          innholdskode: 'tilpasse-arbeidsoppgaver'
        },
        annet
      ]
    case Tiltakskode.GRUPPE_FAG_OG_YRKESOPPLAERING:
    case Tiltakskode.FAG_OG_YRKESOPPLAERING:
    case Tiltakskode.GRUPPE_ARBEIDSMARKEDSOPPLAERING:
    case Tiltakskode.ARBEIDSMARKEDSOPPLAERING:
    case Tiltakskode.VARIG_TILRETTELAGT_ARBEID_SKJERMET:
    case Tiltakskode.TILRETTELAGT_ARBEID_ORDINAER:
    case Tiltakskode.HOYERE_UTDANNING:
    case Tiltakskode.HOYERE_YRKESFAGLIG_UTDANNING:
    case Tiltakskode.NORSKOPPLAERING_GRUNNLEGGENDE_FERDIGHETER_FOV:
    case Tiltakskode.STUDIESPESIALISERING:
      return [annet]
    case Tiltakskode.DIGITALT_OPPFOLGINGSTILTAK:
    default:
      return []
  }
}

export const getUtvidetInnhold = (innhold: TilgjengeligInnhold[]) =>
  innhold.map((i) => {
    const valgt = Math.random() >= 0.5
    const erAnnet = i.innholdskode === INNHOLD_TYPE_ANNET
    return {
      tekst: i.tekst,
      innholdskode: i.innholdskode,
      valgt: valgt,
      beskrivelse:
        valgt && erAnnet
          ? 'Ønsker å kartlegge arbeidsutprøving \nTeste ulike verktøy'
          : null
    }
  })
