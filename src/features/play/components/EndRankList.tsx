import React from 'react';
import { View } from 'react-native';
import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import type { RankingEntry } from '@/domain/game/scoring';
import type { FinishedGame, Participant } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useTitleNames } from '@/features/play/hooks/useTitleNames';
import { useTheme } from '@/theme/ThemeProvider';
import { withAlpha } from '@/theme/color';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { PlayerDetailSheet } from '@/features/play/components/PlayerDetailSheet';
import { medalOf, PODIUM_PLACES, placeOfRank } from '@/features/play/utils/podiumPlaces';
import { rankDetail } from '@/features/play/utils/rankDetail';
import { Tappable } from '@/ui/buttons/Tappable';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The finished game and its whole ranking, the title each seat earned, the seat whose detail is open, and saving a guest. */
export interface EndRankListProps {
  readonly game: FinishedGame;
  readonly ranking: readonly RankingEntry[];
  readonly titles: readonly EarnedTitle[];
  /** The seat whose detail sheet is open, from its line or from its avatar on the podium; none while it is closed. */
  readonly openRow: RankingEntry | undefined;
  readonly onOpen: (row: RankingEntry) => void;
  readonly onClose: () => void;
  readonly onRegister: (guest: Participant) => void;
}

interface RankLineProps {
  readonly game: EndRankListProps['game'];
  readonly row: RankingEntry;
  readonly title: EarnedTitle | undefined;
  readonly first: boolean;
  /** The largest rank number of the ranking, whose digits set the width of the place column. */
  readonly lastRank: number;
  readonly onOpen: () => void;
}

interface RankDigitProps {
  readonly rank: number;
  readonly lastRank: number;
}

/** Share of the winner's gold under every line ranked first, a tie included (decision 0017). */
const GLOW_ALPHA = 0.12;

/**
 * The ranking at every size (decision 0017): one line per seat on the stage, its place, avatar,
 * name, title and total, the avatar left out at the largest text; touching a line opens its detail sheet.
 */
export function EndRankList({ game, ranking, titles, openRow, onOpen, onClose, onRegister }: Readonly<EndRankListProps>): React.JSX.Element {
  const th = useTheme();
  const tourTarget = useTourTarget('end.ranking');
  const titleBySeat = new Map(titles.map((title) => [title.participantId, title]));
  const titleOf = (row: RankingEntry): EarnedTitle | undefined => titleBySeat.get(row.participant.id);
  const lastRank = Math.max(...ranking.map((row) => row.rank));
  return (
    <>
      <Column {...tourTarget} style={{ borderRadius: th.radius.card, backgroundColor: th.colors.stage.panel, overflow: 'hidden' }}>
        {ranking.map((row, i) => (
          <RankLine
            key={row.participant.id}
            game={game}
            row={row}
            title={titleOf(row)}
            first={i === 0}
            lastRank={lastRank}
            onOpen={() => onOpen(row)}
          />
        ))}
      </Column>
      {/* One sheet for the ranking, mounted for the seat touched: its figures are worked out when it opens. */}
      {openRow ? <PlayerDetailSheet game={game} row={openRow} title={titleOf(openRow)} onClose={onClose} onRegister={onRegister} /> : null}
    </>
  );
}

function RankLine({ game, row, title, first, lastRank, onOpen }: Readonly<RankLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const names = useTitleNames(game, row.participant, title);
  const detail = rankDetail(tr, row, title, names);
  // At the largest text the avatar gives its width to the name, as the podium gives way to the list.
  const withAvatar = useTextScale() !== 'largest';
  const { stage } = th.colors;
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityLabel={detail.label}
      onPress={onOpen}
      style={{
        borderTopWidth: first ? 0 : 1,
        borderTopColor: stage.divider,
        backgroundColor: row.rank === 1 ? withAlpha(stage.highlight, GLOW_ALPHA) : undefined,
      }}
    >
      <Row align="center" gap="md" paddingY="md" paddingX="lg">
        <RankDigit rank={row.rank} lastRank={lastRank} />
        {withAvatar ? <ParticipantAvatar seat={row.participant} size={th.size.avatarMd} /> : null}
        <Column flex={1} gap="xxs">
          <Body size="lead" weight="bold" color={stage.text}>
            {names.seatName}
          </Body>
          {title ? (
            <Body size="small" weight="semi" color={th.colors.rarity[title.rarity]}>
              {tr.titles.names[title.id]}
            </Body>
          ) : null}
        </Column>
        <Score value={row.total} size="lead" bold color={stage.text} />
      </Row>
    </Tappable>
  );
}

/** The place alone, gold, silver or bronze for the first three, in a column as wide as the last place, right-aligned. */
function RankDigit({ rank, lastRank }: Readonly<RankDigitProps>): React.JSX.Element {
  const th = useTheme();
  const { stage } = th.colors;
  const metal = rank <= PODIUM_PLACES ? medalOf(stage, placeOfRank(rank)) : stage.muted;
  return (
    <View>
      {/* The last place, unseen: the column keeps its width, one digit below ten seats. */}
      <Score size="title" bold aria-hidden style={{ opacity: 0 }}>
        {lastRank}
      </Score>
      <Score size="title" bold color={metal} style={{ position: 'absolute', right: 0 }}>
        {rank}
      </Score>
    </View>
  );
}
