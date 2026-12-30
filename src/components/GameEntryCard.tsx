import React, { memo } from 'react';
import { GameCard } from '@/components/GameCard';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { catalogLead, gameBadge, gameFacts } from '@/utils/gameCard';
import type { CatalogueGameEntry, GameEntry, MyGameEntry } from '@/utils/gameSections';
import { rulesSummary } from '@/utils/ruleLabels';

/** The game a row shows, and what tapping it does. */
export interface GameEntryCardProps {
  readonly entry: GameEntry;
  readonly onOpen: (entry: GameEntry) => void;
}

interface EntryProps<E extends GameEntry> {
  readonly entry: E;
  readonly onPress: () => void;
}

/** A row of the games list: a game of the user's own with its rules and plays, or a catalogue game. */
// memo (docs/fr/STYLE.md): the SectionList calls renderItem again as it scrolls; a row with the same props is skipped.
export const GameEntryCard = memo(function GameEntryCard({ entry, onOpen }: Readonly<GameEntryCardProps>): React.JSX.Element {
  const onPress = (): void => onOpen(entry);
  return entry.kind === 'mine' ? <MyGameCard entry={entry} onPress={onPress} /> : <CatalogueGameCard entry={entry} onPress={onPress} />;
});

function MyGameCard({ entry, onPress }: Readonly<EntryProps<MyGameEntry>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { template, plays, catalog } = entry;
  return (
    <GameCard
      name={template.name}
      badge={gameBadge(th, { id: template.id, name: template.name, category: catalog?.category })}
      lead={catalogLead(tr, catalog)}
      facts={gameFacts(tr, template, catalog?.box)}
      rules={rulesSummary(tr, template)}
      aside={tr.common.games(plays)}
      onPress={onPress}
      accessibilityLabel={tr.games.cardA11y(template.name, plays)}
    />
  );
}

function CatalogueGameCard({ entry, onPress }: Readonly<EntryProps<CatalogueGameEntry>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { game, name } = entry;
  return (
    <GameCard
      name={name}
      badge={gameBadge(th, { id: game.id, name, category: game.category })}
      lead={game.incomplete ? tr.catalog.incomplete : catalogLead(tr, game)}
      facts={gameFacts(tr, game.rules, game.box)}
      onPress={onPress}
      accessibilityLabel={name}
    />
  );
}
