import { defineGame } from '@/catalog/types';

export const dameDePique = defineGame({
  id: 'dame-de-pique',
  name: { fr: 'Dame de pique', en: 'Hearts' },
  aliases: ['Chasse-coeur', 'Black Lady'],
  category: 'cards',
  box: { traditional: true },
  // Negative scores: the « −26 for the shooter » variant takes 26 off.
  rules: {
    winCondition: 'lowest',
    targetScore: 100,
    allowNegative: true,
    minPlayers: 3,
    maxPlayers: 5,
    roundTotal: 26,
    rotatingDealer: true,
    calculator: 'hearts',
  },
  summary: {
    fr: 'Jeu de levées où l’on évite les cœurs et la dame de pique. La partie s’arrête quand quelqu’un atteint le seuil convenu, souvent 100 points ; le plus petit total gagne.',
    en: 'A trick-taking game where you avoid hearts and the queen of spades. The game ends when someone reaches the agreed limit, often 100 points; the lowest total wins.',
  },
  scoringHelp: {
    fr: 'Chaque cœur ramassé vaut 1 point, la dame de pique 13. Si un joueur ramasse tous les cœurs et la dame (il « tire la lune »), il marque 0 et chacun des autres 26, ou, selon les tables, il retire 26 à son total.',
    en: 'Each heart taken is worth 1 point, the queen of spades 13. If a player takes every heart and the queen (shooting the moon), they score 0 and everyone else 26, or, at some tables, they take 26 off their own total.',
  },
  variants: {
    fr: 'Choisissez la lune dans les variantes du jeu : +26 à chacun des autres ou −26 pour qui la fait. Le sens de la passe et l’ouverture des cœurs varient selon les tables sans changer le décompte. À 3 ou 5 joueurs, on retire des petites cartes pour partager le paquet. Certaines tables retirent 10 points à qui prend le valet de carreau.',
    en: 'Pick how the moon scores in the game variants: +26 to each other player or −26 for the shooter. The passing direction and when hearts may be led vary between tables without changing the count. With 3 or 5 players, a few low cards are removed to share the deck. Some tables take 10 points off whoever takes the jack of diamonds.',
  },
});
