import type { LineUpIssue } from '@/domain/game/newGame';
import { teamCountOf } from '@/domain/game/teams';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** How a line-up breaks the rules, in words; nothing for an empty table, which breaks none, or one that suits them. */
export function lineUpIssueText(tr: Dict, issue: LineUpIssue | undefined, rules: Readonly<Rules>): string | undefined {
  switch (issue) {
    case 'tooMany':
      return tr.newGame.tooMany(rules.maxPlayers);
    case 'tooFew':
      return tr.newGame.tooFew(rules.minPlayers);
    case 'tooFewForTeams':
      return tr.teams.tooFew(teamCountOf(rules));
    case 'empty':
    case undefined:
      return undefined;
  }
}
