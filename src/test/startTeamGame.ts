import type { Game } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import { testApp } from './testApp';

/** Starts a Belote or Coinche game of « Nous » (Ana and Cléo) against « Eux » (Ben and Dan) in the test app. */
export function startTeamGame(calculator: 'belote' | 'coinche', targetScore?: number): Promise<Game> {
  return testApp().services.games.start({
    templateId: null,
    name: calculator,
    rules: { ...QUICK_RULES, calculator, teamPlay: true, ...(targetScore === undefined ? {} : { targetScore }) },
    participants: [
      { color: 0, teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }] },
      { color: 1, teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }] },
    ],
  });
}
