import { guideText } from '@/catalog/guides';
import { ownRulesOf, replayRulesOf } from '@/catalog/ownRules';
import type { CatalogExpansion, CatalogGame } from '@/catalog/types';
import { lineUpIssue } from '@/domain/game/newGame';
import { isEveryPlayerRegistered, rematchLineUp } from '@/domain/game/participants';
import type { Game, GameTemplate, Player, Rules } from '@/domain/game/types';
import type { NewGameSetup } from '@/features/new-game/utils/newGameReducer';
import type { Dict } from '@/i18n';
import type { Locale } from '@/lib/format';
import { hasSettableRules } from '@/utils/settableRules';

/** The records behind a game to play; none of them for a quick game. */
export interface PlayedRecords {
  /** The user's game, undefined for a quick game or a catalogue game that has no template. */
  readonly template: GameTemplate | undefined;
  readonly entry: CatalogGame | undefined;
  /** The game a rematch plays again. */
  readonly rematch: Game | undefined;
  /** Whether the same template or catalogue entry was played before. */
  readonly isPlayed: boolean;
  /** The rules a quick game starts from. */
  readonly quickRules: Rules;
}

/** What a game to play is called, the rules it starts from and where its setup opens. */
export interface GameToPlay {
  readonly gameName: string;
  /** The game's own rules, which those of this game are compared with. */
  readonly defaults: Rules;
  readonly expansions: readonly CatalogExpansion[];
  readonly isQuick: boolean;
  readonly isRematch: boolean;
  /** Whether its rules can be kept for its next games: not those of a removed game, played again. */
  readonly canKeepRules: boolean;
  /** Whether the rules card has anything to set. */
  readonly isSettable: boolean;
  /** Whether its rules have to be seen before it starts: a quick game, or a game never played. */
  readonly rulesDue: boolean;
  readonly setup: NewGameSetup;
}

/** Where a game is set up: the language its names are in, and who can still sit. */
export interface GameToPlayContext {
  readonly tr: Dict;
  readonly locale: Locale;
  readonly players: readonly Player[];
}

/** What the records of a game to play make of it. */
export function gameToPlayOf(
  { template, entry, rematch, isPlayed, quickRules }: PlayedRecords,
  { tr, locale, players }: GameToPlayContext
): GameToPlay {
  const isQuick = rematch ? rematch.templateId === null : !template && !entry;
  const ownRules = isQuick ? quickRules : ownRulesOf(template, entry);
  const defaults = ownRules ?? rematch?.rulesSnapshot ?? quickRules;
  const rules = rematch ? replayRulesOf(rematch, template, entry) : defaults;
  const expansions = entry?.expansions ?? [];
  const isSettable = hasSettableRules(rules, { isQuick, expansions });

  return {
    gameName: rematch?.name ?? template?.name ?? (entry ? guideText(entry, locale).name : tr.newGame.quickName),
    defaults,
    expansions,
    isQuick,
    isRematch: rematch !== undefined,
    canKeepRules: ownRules !== undefined,
    isSettable,
    rulesDue: isSettable && !rematch && !isPlayed,
    setup: rematch ? rematchSetup(rematch, { rules, isSettable, players }) : { rules, step: 'players' },
  };
}

/** A rematch opens on its rules, its table set; on its players when one was deleted or they no longer fit, or when it has no rules to set. */
function rematchSetup(
  game: Readonly<Game>,
  { rules, isSettable, players }: { readonly rules: Rules; readonly isSettable: boolean; readonly players: readonly Player[] }
): NewGameSetup {
  const lineUp = rematchLineUp(game, players);
  const isTableSet = isEveryPlayerRegistered(game, players) && !lineUpIssue(lineUp.seats.length, rules);

  return { rules, lineUp, step: isSettable && isTableSet ? 'rules' : 'players' };
}
