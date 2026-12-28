import type { ReminderEntry } from './types';

/** The bonuses of Kingdomino's two optional rules, « Empire du milieu » and « Harmonie » in its French booklet: earned whole or not at all. */
export const KINGDOMINO_BONUSES = { centredCastle: 10, fullKingdom: 5 } as const;

/** The score pad of Kingdomino. */
export const KINGDOMINO_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['wheatFields', 'woods', 'lakes', 'meadows', 'swamps', 'mines'],
    facts: [
      {
        when: {
          fr: 'Domaine sans couronne',
          en: 'Domain without crowns',
          de: 'Gebiet ohne Krone',
          es: 'Dominio sin corona',
          it: 'Dominio senza corone',
          nl: 'Domein zonder kroon',
          pl: 'Domena bez korony',
          pt: 'Domínio sem coroa',
        },
        points: 0,
      },
    ],
    note: {
      fr: 'Cases × couronnes de chaque domaine, à additionner par terrain.',
      en: 'Squares × crowns of each domain, added up for each terrain.',
      de: 'Felder × Kronen jedes Gebiets, je Landschaft addiert.',
      es: 'Casillas × coronas de cada dominio, sumadas por terreno.',
      it: 'Caselle × corone di ogni dominio, sommate per terreno.',
      nl: 'Vakken × kronen van elk domein, opgeteld per terrein.',
      pl: 'Pola × korony każdej domeny, zsumowane według terenu.',
      pt: 'Casas × coroas de cada domínio, somadas por terreno.',
    },
  },
  {
    lines: ['centredCastle'],
    facts: [
      {
        when: {
          fr: 'Règle optionnelle, même si le royaume est incomplet',
          en: 'Optional rule, even in an incomplete kingdom',
          de: 'Optionale Regel, auch bei unvollständigem Königreich',
          es: 'Regla opcional, aunque el reino esté incompleto',
          it: 'Regola opzionale, anche con un regno incompleto',
          nl: 'Optionele regel, ook bij een onvolledig koninkrijk',
          pl: 'Zasada opcjonalna, także w niepełnym królestwie',
          pt: 'Regra opcional, mesmo com o reino incompleto',
        },
        points: KINGDOMINO_BONUSES.centredCastle,
      },
    ],
  },
  {
    lines: ['fullKingdom'],
    facts: [
      {
        when: {
          fr: 'Règle optionnelle, aucun domino défaussé',
          en: 'Optional rule, no domino discarded',
          de: 'Optionale Regel, kein Domino abgeworfen',
          es: 'Regla opcional, ningún dominó descartado',
          it: 'Regola opzionale, nessuna tessera scartata',
          nl: 'Optionele regel, geen domino afgelegd',
          pl: 'Zasada opcjonalna, bez odrzuconych kafelków',
          pt: 'Regra opcional, nenhum dominó descartado',
        },
        points: KINGDOMINO_BONUSES.fullKingdom,
      },
    ],
  },
];
