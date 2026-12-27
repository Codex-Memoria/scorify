/**
 * Pétanque and palet, two teams scoring by mène: only the team closest to the jack (cochonnet,
 * maître) scores, one point per boule or palet closer than the other team's best.
 */

/** A game scored by mène; it sets the most points a mène can bring. */
export type MeneGame = 'petanque' | 'palet';

/**
 * The most a mène can bring: six boules a team in triplette or doublette (FIPJP), and eight palets,
 * the most a team plays on the board.
 */
export const MENE_MAX: Readonly<Record<MeneGame, number>> = { petanque: 6, palet: 8 };
