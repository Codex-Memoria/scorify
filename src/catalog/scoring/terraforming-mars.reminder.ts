import { SECOND } from './sharedPhrases';
import type { ReminderEntry } from './types';

/** The final scoring of Terraforming Mars. */
export const TERRAFORMING_MARS_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['terraformRating'],
    facts: [
      {
        when: {
          fr: 'Par niveau atteint',
          en: 'Per step reached',
          de: 'Pro erreichter Stufe',
          es: 'Por nivel alcanzado',
          it: 'Per ogni grado raggiunto',
          nl: 'Per bereikte stap',
          pl: 'Za osiągnięty poziom',
          pt: 'Por nível alcançado',
        },
        points: 1,
      },
    ],
  },
  {
    lines: ['awards'],
    facts: [
      {
        when: { fr: 'Premier', en: 'First', de: 'Erster', es: 'Primero', it: 'Primo', nl: 'Eerste', pl: 'Pierwszy', pt: 'Primeiro' },
        points: 5,
      },
      {
        when: SECOND,
        points: 2,
        players: { min: 3 },
      },
    ],
    note: {
      fr: 'Les ex æquo marquent autant. Des premiers ex æquo ne laissent pas de deuxième.',
      en: 'Tied players score the same. A tie for first leaves no second.',
      de: 'Bei Gleichstand gleich viele Punkte. Teilen sich mehrere den ersten Platz, gibt es keinen zweiten.',
      es: 'Los empatados puntúan lo mismo. Un empate en el primer puesto no deja segundo.',
      it: 'Chi è alla pari segna gli stessi punti. Una parità al primo posto non lascia un secondo.',
      nl: 'Wie gelijk staat, scoort hetzelfde. Een gedeelde eerste plaats laat geen tweede over.',
      pl: 'Remisujący dostają tyle samo. Remis o pierwsze miejsce oznacza brak drugiego.',
      pt: 'Os empatados marcam o mesmo. Um empate no primeiro lugar não deixa segundo.',
    },
  },
  {
    lines: ['milestones'],
    isRate: true,
    facts: [
      {
        when: {
          fr: 'Par objectif revendiqué',
          en: 'Per milestone claimed',
          de: 'Pro beanspruchtem Meilenstein',
          es: 'Por hito reclamado',
          it: 'Per traguardo rivendicato',
          nl: 'Per geclaimde mijlpaal',
          pl: 'Za zdobyty kamień milowy',
          pt: 'Por marco reivindicado',
        },
        points: 5,
      },
    ],
  },
  {
    lines: ['greeneries'],
    facts: [
      {
        when: {
          fr: 'Par tuile',
          en: 'Per tile',
          de: 'Pro Plättchen',
          es: 'Por loseta',
          it: 'Per tessera',
          nl: 'Per tegel',
          pl: 'Za kafelek',
          pt: 'Por peça',
        },
        points: 1,
      },
    ],
  },
  {
    lines: ['cities'],
    facts: [
      {
        when: {
          fr: 'Par forêt voisine, quel que soit son propriétaire',
          en: 'Per adjacent greenery, whoever owns it',
          de: 'Pro angrenzender Grünfläche, egal wem sie gehört',
          es: 'Por zona verde vecina, sea de quien sea',
          it: 'Per area verde adiacente, di chiunque sia',
          nl: 'Per aangrenzend groengebied, van wie dan ook',
          pl: 'Za sąsiedni obszar zieleni, bez względu na właściciela',
          pt: 'Por zona verde vizinha, seja de quem for',
        },
        points: 1,
      },
    ],
  },
  {
    lines: ['cards'],
    note: {
      fr: 'Points inscrits sur les cartes, événements joués compris. Certaines en retirent.',
      en: 'Points printed on the cards, played events included. Some take points off.',
      de: 'Auf den Karten aufgedruckte Punkte, gespielte Ereignisse eingeschlossen. Manche ziehen Punkte ab.',
      es: 'Puntos impresos en las cartas, incluidos los eventos jugados. Algunas restan.',
      it: 'Punti stampati sulle carte, eventi giocati compresi. Alcune ne tolgono.',
      nl: 'Punten die op de kaarten staan, gespeelde gebeurtenissen inbegrepen. Sommige trekken punten af.',
      pl: 'Punkty nadrukowane na kartach, łącznie z zagranymi wydarzeniami. Niektóre odejmują punkty.',
      pt: 'Pontos impressos nas cartas, incluindo os eventos jogados. Algumas tiram pontos.',
    },
  },
];
