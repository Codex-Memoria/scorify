import { defineGame } from '@/catalog/types';

export const kems = defineGame({
  id: 'kems',
  name: { fr: 'Kems', en: 'Kemps' },
  category: 'cards',
  box: { traditional: true },
  rules: { targetScore: 5, minPlayers: 4, maxPlayers: 8, teamPlay: true, rotatingDealer: true },
  summary: {
    fr: 'Jeu de cartes en équipes : chacun cherche à réunir quatre cartes de même valeur et le fait savoir à son partenaire par un signe secret convenu à l’avance. Le partenaire crie « Kems » ; les adversaires qui ont repéré le signe crient « Contre-Kems ».',
    en: 'A team card game: everyone tries to collect four cards of the same rank and tells their partner with a secret sign agreed beforehand. The partner calls “Kems”; opponents who spotted the sign call “Counter-Kems”.',
  },
  scoringHelp: {
    fr: 'Un Kems ou un Contre-Kems juste rapporte 1 point à l’équipe qui l’annonce, un double Kems (les deux partenaires ont chacun un carré) 2 points. Une annonce fausse donne 1 point aux adversaires.',
    en: 'A right Kems or Counter-Kems gives 1 point to the team that calls it, a double Kems (both partners hold four of a kind) 2 points. A wrong call gives 1 point to the opponents.',
  },
  variants: {
    fr: 'Il n’y a pas d’objectif officiel : 5 points conviennent pour une première partie. À 6 ou 8, on joue en 3 ou 4 équipes. Variante KEMPS : l’équipe qui perd une manche prend une lettre, et la première à écrire KEMPS a perdu (réglez « Plus petit score gagne » avec l’objectif 5). Certaines tables comptent 2 points pour un Kems et 4 pour un double Kems.',
    en: 'There is no official target: 5 points suit a first game. With 6 or 8 players, play in 3 or 4 teams. KEMPS variant: the team that loses a round takes a letter, and the first to spell KEMPS loses (set “Lowest score wins” with a target of 5). Some tables count 2 points for a Kems and 4 for a double Kems.',
  },
});
