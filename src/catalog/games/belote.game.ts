import { defineGame } from '@/catalog/types';

export const belote = defineGame({
  id: 'belote',
  name: { fr: 'Belote', en: 'Belote' },
  aliases: ['Belotte'],
  category: 'cards',
  box: { traditional: true },
  rules: {
    targetScore: 1000,
    scoreStep: 10,
    quickButtons: false,
    maxPlayers: 4,
    roundTotal: 162,
    teamPlay: true,
    minPlayers: 4,
    rotatingDealer: true,
    calculator: 'belote',
  },
  summary: {
    fr: 'Jeu de levées à 32 cartes, souvent en deux équipes de deux. Celui qui choisit l’atout doit faire plus de points que ses adversaires. La première équipe à 1 000 points gagne.',
    en: 'A 32-card trick-taking game, usually in two teams of two. Whoever picks trump must score more than the opponents. The first team to 1,000 points wins.',
  },
  scoringHelp: {
    fr: 'Une donne vaut 162 points (dix de der compris), plus 20 pour belote-rebelote. Si le preneur fait moins que la défense, il est « dedans » : la défense marque les 162 points. Capot (toutes les levées) : 252 points. Égalité 81-81 (litige) : la défense marque ses points, ceux du preneur vont à l’équipe qui gagne la donne suivante. Les annonces (tierce 20, cinquante 50, cent 100, carrés de 100 à 200) comptent pour battre la défense.',
    en: 'A deal is worth 162 points (including the last-trick bonus), plus 20 for belote-rebelote. If the taker scores less than the defence, they are “dedans”: the defence scores all 162. Capot (every trick): 252 points. On an 81-81 tie (litige), the defence scores its points and the taker’s go to the team that wins the next deal. Announcements (tierce 20, fifty 50, hundred 100, four of a kind 100 to 200) count towards beating the defence.',
  },
  variants: {
    fr: 'Beaucoup jouent en 501 points au lieu de 1 000. Toutes les tables ne jouent pas les annonces ; les carrés de 7 et de 8 ne comptent pas. La Fédération Française de Belote joue la belote classique sans annonces.',
    en: 'Many play to 501 points instead of 1,000. Not every table plays announcements; four sevens or four eights score nothing. The French Belote federation plays classic Belote without announcements.',
  },
});
