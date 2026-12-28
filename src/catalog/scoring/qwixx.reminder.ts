import type { ReminderEntry } from './types';

/** The scale the Qwixx card prints under its rows, and its misthrows. */
export const QWIXX_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['redRow', 'yellowRow', 'greenRow', 'blueRow'],
    scale: {
      unit: { fr: 'Croix', en: 'Crosses', de: 'Kreuze', es: 'Cruces', it: 'Croci', nl: 'Kruisjes', pl: 'Krzyżyki', pt: 'Cruzes' },
      points: [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78],
    },
    note: {
      fr: 'Le cadenas coché compte pour une croix.',
      en: 'A crossed lock counts as a cross.',
      de: 'Ein angekreuztes Schloss zählt als Kreuz.',
      es: 'El candado marcado cuenta como una cruz.',
      it: 'Il lucchetto segnato conta come una croce.',
      nl: 'Een aangekruist slot telt als een kruisje.',
      pl: 'Skreślona kłódka liczy się jako krzyżyk.',
      pt: 'O cadeado marcado conta como uma cruz.',
    },
  },
  {
    lines: ['penalties'],
    isRate: true,
    facts: [
      {
        when: {
          fr: 'Par lancer raté',
          en: 'Per misthrow',
          de: 'Pro Fehlwurf',
          es: 'Por tirada fallida',
          it: 'Per lancio fallito',
          nl: 'Per mislukte worp',
          pl: 'Za nieudany rzut',
          pt: 'Por lançamento falhado',
        },
        points: 5,
      },
    ],
  },
];
