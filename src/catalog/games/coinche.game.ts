import { defineGame } from '@/catalog/types';

export const coinche = defineGame({
  id: 'coinche',
  name: { fr: 'Coinche', en: 'Coinche' },
  aliases: ['Belote contrée', 'Belote coinchée', 'La contrée'],
  category: 'cards',
  box: { traditional: true },
  rules: {
    targetScore: 2000,
    scoreStep: 10,
    quickButtons: false,
    minPlayers: 4,
    maxPlayers: 4,
    teamPlay: true,
    rotatingDealer: true,
    calculator: 'coinche',
  },
  summary: {
    fr: 'Belote avec enchères, en deux équipes de deux. Les équipes annoncent un contrat (de 80 à 180, ou capot) ; l’équipe qui l’emporte doit le réaliser. La première équipe au total fixé gagne.',
    en: 'Belote with bidding, in two teams of two. Teams bid a contract (80 to 180, or capot); the winning team must make it. The first team to the agreed total wins.',
  },
  scoringHelp: {
    fr: 'Contrat réussi : l’équipe marque la valeur du contrat plus ses points réalisés ; la défense marque ses points. Un capot réussi, annoncé ou non, vaut 250 seuls par défaut. Les règles du jeu permettent d’y ajouter les points réalisés. Contrat chuté : la défense marque 160 plus la valeur du contrat. Coinché, les points sont doublés ; surcoinché, quadruplés. Les annonces (tierce 20, cinquante 50, cent 100, carrés de 100 à 200) aident à réaliser le contrat, et le preneur doit aussi faire plus que la défense ; par défaut, elles ne sont pas doublées.',
    en: 'Contract made: the team scores the contract value plus the points it made; the defence scores its points. A made capot, bid or not, scores 250 alone by default; the game rules can add the points made. Contract failed: the defence scores 160 plus the contract value. Coinched, points are doubled; surcoinched, quadrupled. Announcements (tierce 20, fifty 50, hundred 100, four of a kind 100 to 200) help make the contract, and the taker must also beat the defence; by default, they are not doubled.',
  },
  variants: {
    fr: 'L’objectif varie selon les tables : 1 000, 1 500 ou 2 000 points. Le décompte aussi : certaines tables ne marquent que le contrat (sans les points faits), ou comptent la coinche autrement. Certaines tables ajoutent les contrats Sans Atout et Tout Atout. Pour compter comme la Fédération Française de Belote : contrat coinché à 160, annonces multipliées et prises par le gagnant, capot à 250 plus le contrat, scores arrondis à la dizaine.',
    en: 'The target varies between tables: 1,000, 1,500 or 2,000 points. So does the scoring: some tables score only the bid (not the points made), or count the coinche differently. Some tables also play No Trumps and All Trumps contracts. To count like the French Belote federation: coinched contract at 160, announcements multiplied and taken by the winner, capot at 250 plus the bid, scores rounded to ten.',
  },
});
