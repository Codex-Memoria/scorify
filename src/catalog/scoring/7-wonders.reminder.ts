import { PER_THREE_COINS, PRINTED_ON_CARDS } from './sharedPhrases';
import type { ReminderEntry, ReminderText } from './types';

const BY_CARD_EFFECT: ReminderText = {
  fr: 'Selon l’effet de chaque carte.',
  en: 'By the effect of each card.',
  de: 'Je nach Effekt der Karte.',
  es: 'Según el efecto de cada carta.',
  it: 'Secondo l’effetto di ogni carta.',
  nl: 'Volgens het effect van elke kaart.',
  pl: 'Według efektu każdej karty.',
  pt: 'Segundo o efeito de cada carta.',
};

/** The seven categories of 7 Wonders. */
export const SEVEN_WONDERS_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['wonder'],
    note: {
      fr: 'Points des étapes construites.',
      en: 'Points of the stages built.',
      de: 'Punkte der gebauten Stufen.',
      es: 'Puntos de las etapas construidas.',
      it: 'Punti degli stadi costruiti.',
      nl: 'Punten van de gebouwde fasen.',
      pl: 'Punkty ukończonych etapów.',
      pt: 'Pontos das etapas construídas.',
    },
  },
  { lines: ['treasury'], isRate: true, facts: [{ when: PER_THREE_COINS, points: 1 }] },
  {
    lines: ['military'],
    scale: {
      unit: {
        fr: 'Victoire à l’âge',
        en: 'Victory in age',
        de: 'Sieg im Zeitalter',
        es: 'Victoria en la era',
        it: 'Vittoria nell’era',
        nl: 'Overwinning in tijdperk',
        pl: 'Zwycięstwo w epoce',
        pt: 'Vitória na era',
      },
      points: [1, 3, 5],
    },
    facts: [
      {
        when: { fr: 'Défaite', en: 'Defeat', de: 'Niederlage', es: 'Derrota', it: 'Sconfitta', nl: 'Nederlaag', pl: 'Porażka', pt: 'Derrota' },
        points: -1,
      },
    ],
  },
  { lines: ['civic'], note: PRINTED_ON_CARDS },
  { lines: ['commercial'], note: BY_CARD_EFFECT },
  {
    lines: ['science'],
    scale: {
      unit: {
        fr: 'Symboles identiques',
        en: 'Identical symbols',
        de: 'Gleiche Symbole',
        es: 'Símbolos iguales',
        it: 'Simboli uguali',
        nl: 'Gelijke symbolen',
        pl: 'Jednakowe symbole',
        pt: 'Símbolos iguais',
      },
      points: [1, 4, 9, 16, 25, 36],
    },
    facts: [
      {
        when: {
          fr: 'Par lot de 3 symboles différents',
          en: 'Per set of 3 different symbols',
          de: 'Pro Satz aus 3 verschiedenen Symbolen',
          es: 'Por grupo de 3 símbolos distintos',
          it: 'Per ogni gruppo di 3 simboli diversi',
          nl: 'Per set van 3 verschillende symbolen',
          pl: 'Za zestaw 3 różnych symboli',
          pt: 'Por conjunto de 3 símbolos diferentes',
        },
        points: 7,
      },
    ],
  },
  { lines: ['guilds'], note: BY_CARD_EFFECT },
];
