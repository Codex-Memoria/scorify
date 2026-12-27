import type { ReminderEntry, ReminderText } from './types';

const LARGEST: ReminderText = {
  fr: 'Bonus du plus grand',
  en: 'Bonus for the largest',
  de: 'Bonus für das größte',
  es: 'Bonificación a la mayor',
  it: 'Bonus per la più grande',
  nl: 'Bonus voor het grootste',
  pl: 'Premia za największy',
  pt: 'Bónus da maior',
};

const FOR_TWO = { min: 2, max: 2 };
const FROM_THREE = { min: 3 };

/** Cascadia's animals, habitats with their majorities, and nature tokens. */
export const CASCADIA_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['bears', 'elk', 'salmon', 'hawks', 'foxes'],
    note: {
      fr: 'Selon la carte de décompte choisie pour chaque animal.',
      en: 'By the scoring card chosen for each animal.',
      de: 'Nach der Wertungskarte, die für jedes Tier gewählt wurde.',
      es: 'Según la carta de puntuación elegida para cada animal.',
      it: 'Secondo la carta punteggio scelta per ogni animale.',
      nl: 'Volgens de gekozen scorekaart van elk dier.',
      pl: 'Według karty punktacji wybranej dla każdego zwierzęcia.',
      pt: 'Segundo a carta de pontuação escolhida para cada animal.',
    },
  },
  {
    lines: ['mountains', 'forests', 'prairies', 'wetlands', 'rivers'],
    facts: [
      {
        when: {
          fr: 'Par tuile du plus grand ensemble',
          en: 'Per tile of your largest area',
          de: 'Pro Plättchen des größten Gebiets',
          es: 'Por loseta de la zona más grande',
          it: 'Per tessera dell’area più grande',
          nl: 'Per tegel van het grootste gebied',
          pl: 'Za kafelek największego obszaru',
          pt: 'Por peça da maior área',
        },
        points: 1,
      },
      {
        when: {
          fr: 'Bonus d’un ensemble de 7 tuiles ou plus',
          en: 'Bonus for an area of 7 tiles or more',
          de: 'Bonus für ein Gebiet ab 7 Plättchen',
          es: 'Bonificación por una zona de 7 losetas o más',
          it: 'Bonus per un’area di 7 o più tessere',
          nl: 'Bonus voor een gebied van 7 of meer tegels',
          pl: 'Premia za obszar co najmniej 7 kafelków',
          pt: 'Bónus por uma área de 7 ou mais peças',
        },
        points: 2,
        players: { min: 1, max: 1 },
      },
      {
        when: LARGEST,
        points: 2,
        players: FOR_TWO,
      },
      {
        when: {
          fr: 'Bonus en cas d’égalité, chacun',
          en: 'Bonus if tied, each',
          de: 'Bonus bei Gleichstand, je',
          es: 'Bonificación en caso de empate, cada uno',
          it: 'Bonus in caso di parità, ciascuno',
          nl: 'Bonus bij gelijkspel, elk',
          pl: 'Premia przy remisie, każdy',
          pt: 'Bónus em caso de empate, cada um',
        },
        points: 1,
        players: FOR_TWO,
      },
      {
        when: LARGEST,
        points: 3,
        players: FROM_THREE,
      },
      {
        when: {
          fr: 'Bonus du deuxième',
          en: 'Bonus for the second largest',
          de: 'Bonus für das zweitgrößte',
          es: 'Bonificación a la segunda',
          it: 'Bonus per la seconda',
          nl: 'Bonus voor het op één na grootste',
          pl: 'Premia za drugi największy',
          pt: 'Bónus da segunda',
        },
        points: 1,
        players: FROM_THREE,
      },
      {
        when: {
          fr: '2 ex æquo en tête, chacun',
          en: '2 tied for the largest, each',
          de: '2 gleichauf an der Spitze, je',
          es: '2 empatados en cabeza, cada uno',
          it: '2 alla pari in testa, ciascuno',
          nl: '2 gelijk aan kop, elk',
          pl: 'Remis 2 graczy na czele, każdy',
          pt: '2 empatados na frente, cada um',
        },
        points: 2,
        players: FROM_THREE,
      },
      {
        when: {
          fr: '3 ou 4 ex æquo en tête, chacun',
          en: '3 or 4 tied for the largest, each',
          de: '3 oder 4 gleichauf an der Spitze, je',
          es: '3 o 4 empatados en cabeza, cada uno',
          it: '3 o 4 alla pari in testa, ciascuno',
          nl: '3 of 4 gelijk aan kop, elk',
          pl: 'Remis 3 lub 4 graczy na czele, każdy',
          pt: '3 ou 4 empatados na frente, cada um',
        },
        points: 1,
        players: FROM_THREE,
      },
      {
        when: {
          fr: 'Deuxième ex æquo, ou derrière des ex æquo',
          en: 'Tied for second, or second behind a tie',
          de: 'Zweiter bei Gleichstand oder hinter einem Gleichstand',
          es: 'Segundo empatado, o por detrás de un empate',
          it: 'Secondo a pari merito, o dietro una parità',
          nl: 'Gedeeld tweede, of tweede na een gelijkspel',
          pl: 'Remis o drugie miejsce lub drugi za remisem',
          pt: 'Segundo empatado, ou atrás de um empate',
        },
        points: 0,
        players: FROM_THREE,
      },
    ],
  },
  {
    lines: ['natureTokens'],
    facts: [
      {
        when: {
          fr: 'Par jeton restant',
          en: 'Per token left',
          de: 'Pro übrigem Marker',
          es: 'Por ficha restante',
          it: 'Per gettone rimasto',
          nl: 'Per overgebleven fiche',
          pl: 'Za pozostały żeton',
          pt: 'Por ficha restante',
        },
        points: 1,
      },
    ],
  },
];
