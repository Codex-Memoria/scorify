import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { templateRules } from '@/domain/game/templateRules';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';
import type { Game, GameTemplate, Rules } from '@/domain/game/types';
import RoundSheetScreen from '@/features/round-entry/screens/RoundSheetScreen';
import { itemAt } from '@/lib/list';
import type { HostElement } from './hostElements';
import { renderApp } from './render';
import { setParams } from './router';
import { testApp } from './testApp';

/** The rules of the games the round sheet tests play: first to 6 000, in steps of 100. */
export const MILLE_SABORDS_RULES: Rules = { ...QUICK_RULES, targetScore: 6000, scoreStep: 100, quickButtons: true };

/** What a test sets on the game it opens: its guests, rules, saved rounds, route params and catalogue template. */
export interface OpenRoundSheetOptions {
  /** The game's name, for a test that reads it (Mille Sabords by default); a catalogue `template` brings its own. */
  readonly name?: string;
  readonly names?: readonly string[];
  readonly rules?: Rules;
  /** The scores of each round already saved, in the order of the guests. */
  readonly played?: readonly (readonly number[])[];
  readonly params?: Readonly<Record<string, string>>;
  /** A catalogue game's template, whose rules replace `rules`. */
  readonly template?: GameTemplate;
}

/** Starts a game for `names` (Ana, Ben and Cléo by default), saves `played`, and opens its round sheet. */
export async function openRoundSheet({
  name = 'Mille Sabords',
  names = ['Ana', 'Ben', 'Cléo'],
  rules = MILLE_SABORDS_RULES,
  played = [],
  params = {},
  template,
}: Readonly<OpenRoundSheetOptions> = {}): Promise<Game> {
  const { games } = testApp().services;
  const game = await games.start({
    templateId: template?.id ?? null,
    name: template?.name ?? name,
    rules: template ? templateRules(template) : rules,
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  for (const [i, scores] of played.entries()) await games.submitRound(game.id, scoresBySeat(game, scores, i + 1));
  setParams({ id: game.id, ...params });
  await renderApp(React.createElement(RoundSheetScreen));
  return game;
}

/** A saved round's scores keyed by seat; a row without one score per guest is a mistake in the test, so it throws. */
function scoresBySeat(game: Readonly<Game>, scores: readonly number[], roundNumber: number): Readonly<Record<ParticipantId, number>> {
  const guests = game.participants.length;
  if (scores.length !== guests) throw new Error(`played round ${roundNumber}: ${scores.length} scores for ${guests} guests`);

  return Object.fromEntries(game.participants.map((p, i) => [p.id, itemAt(scores, i, `played round ${roundNumber}`)]));
}

/** The score field of the guest called `name` on the round sheet on screen. */
export const scoreFieldOf = (name: string): HostElement => screen.getByLabelText(`Score de ${name}`);

/** Reaches the score field of `name` by hand, as the phone tells it: with the focus a finger gives it. */
export async function reachScoreField(name: string): Promise<void> {
  await fireEvent(scoreFieldOf(name), 'pressIn');
  await fireEvent(scoreFieldOf(name), 'focus');
}

/** The store's copy of `game`, as it is after what the screen saved. */
export const storedGameOf = (game: Pick<Game, 'id'>): Game | undefined =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === game.id);
