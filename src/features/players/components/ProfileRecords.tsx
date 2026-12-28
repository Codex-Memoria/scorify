import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import type { FinishedGame } from '@/domain/game/types';
import type { ProfileRecord } from '@/features/players/utils/profileLabels';
import { recordEntryLabel } from '@/features/players/utils/profileLabels';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';

/** A player's personal records, and where a game's record leads. */
export interface ProfileRecordsProps {
  readonly records: readonly ProfileRecord[];
  readonly onOpenGame: (game: FinishedGame) => void;
}

interface RecordRowProps {
  readonly record: ProfileRecord;
  readonly last: boolean;
  readonly onOpenGame: (game: FinishedGame) => void;
}

/** The player's latest win and loss, each opening its game, and longest winning streak, one row each. */
export function ProfileRecords({ records, onOpenGame }: Readonly<ProfileRecordsProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="md">
      <Label>{tr.profile.records}</Label>
      <Card>
        {records.map((record, i) => (
          <RecordRow key={record.label} record={record} last={i === records.length - 1} onOpenGame={onOpenGame} />
        ))}
      </Card>
    </Column>
  );
}

/** A record's row: a button when it was set in a game, a plain row for the streak. */
function RecordRow({ record, last, onOpenGame }: Readonly<RecordRowProps>): React.JSX.Element {
  const th = useTheme();
  const { game } = record;
  const style: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: th.space.md,
    paddingVertical: th.space.lg,
    paddingHorizontal: th.space.lg,
    ...rowDivider(th, last),
  };
  const content = (
    <>
      <View style={{ flex: 1 }}>
        <Body weight="semi">{record.label}</Body>
        <Body size="small" muted>
          {record.sub}
        </Body>
      </View>
      {/* A date is no score: only the streak, a number, takes the figures' face. */}
      {game ? (
        <Body weight="semi">{record.value}</Body>
      ) : (
        <Score size="title" bold>
          {record.value}
        </Score>
      )}
    </>
  );
  if (!game) return <View style={style}>{content}</View>;
  return (
    <Tappable onPress={() => onOpenGame(game)} accessibilityRole="button" accessibilityLabel={recordEntryLabel(record)} style={style}>
      {content}
    </Tappable>
  );
}
