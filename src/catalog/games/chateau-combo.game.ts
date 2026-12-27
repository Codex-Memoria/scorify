import { CHATEAU_COMBO_REMINDER } from '@/catalog/scoring/chateau-combo.reminder';
import { defineGame } from '@/catalog/types';

export const chateauCombo = defineGame({
  id: 'chateau-combo',
  name: { fr: 'Château Combo', en: 'Château Combo' },
  category: 'cards',
  box: { publisher: 'Catch Up Games', designers: ['Grégory Grard', 'Mathieu Roussel'], year: 2024, playMinutes: { min: 25, max: 25 }, minAge: 10 },
  rules: { finalScoring: true, maxPlayers: 5, sheetLines: [{ id: 'tableauCards', boxes: 9 }, { id: 'keys' }] },
  scoringReminder: CHATEAU_COMBO_REMINDER,
  summary: {
    fr: 'On recrute des personnages pour bâtir un château de 3 × 3 cartes dont les effets se combinent. Tout se compte à la fin.',
    en: 'Recruit characters to build a 3 × 3 castle of cards whose effects combine. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Chaque carte de votre château rapporte les points indiqués par son effet (selon sa position, ses voisines, les blasons…). Une carte face cachée ne rapporte rien. Additionnez-les toutes, plus 1 point par clé restante.',
    en: 'Each card in your castle scores as its effect says (by position, neighbours, crests…). A face-down card scores nothing. Add them all up, plus 1 point per key left.',
  },
});
