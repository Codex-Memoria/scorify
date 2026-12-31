import React from 'react';
import { ScrollView } from 'react-native';
import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import type { RankingEntry } from '@/domain/game/scoring';
import type { FinishedGame, Participant } from '@/domain/game/types';
import { seatGameDetail } from '@/domain/stats/seatGameDetail';
import { useT } from '@/i18n';
import { useIsNewTitle } from '@/features/play/hooks/useIsNewTitle';
import { useTitleNames } from '@/features/play/hooks/useTitleNames';
import type { EarnedDetail } from '@/features/play/utils/rankDetail';
import { rankDetail } from '@/features/play/utils/rankDetail';
import type { DetailLine } from '@/features/play/utils/playerDetailLines';
import { playerDetailLines } from '@/features/play/utils/playerDetailLines';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { Chip } from '@/ui/display/Chip';
import { ModalCard } from '@/ui/feedback/ModalCard';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The game, the ranking row and title of the seat to tell, and what closing the sheet and saving a guest do. */
export interface PlayerDetailSheetProps {
  readonly game: FinishedGame;
  readonly row: RankingEntry;
  readonly title: EarnedTitle | undefined;
  readonly onClose: () => void;
  readonly onRegister: (guest: Participant) => void;
}

interface TitleHeadingProps {
  /** The title's name and rarity as the sheet writes them. */
  readonly earned: Pick<EarnedDetail, 'title' | 'rarity'>;
  readonly rarity: EarnedTitle['rarity'];
  readonly isNew: boolean;
}

interface DetailRowProps {
  readonly line: DetailLine;
  /** Whether the line is the sheet's last, which draws no divider under it. */
  readonly last: boolean;
}

/** The tallest the sheet gets: its header stays in view, the lines scroll under it (German at the largest text tier). */
const MAX_SHEET_HEIGHT = '90%';

/**
 * A seat's detail at the end of a game, a bottom sheet for a guest as for anyone (decision 0017): place and total,
 * title, the six lines of its game, and for a guest the way to save them. « Fermer », the backdrop and Back close it.
 */
export function PlayerDetailSheet({ game, row, title, onClose, onRegister }: Readonly<PlayerDetailSheetProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const names = useTitleNames(game, row.participant, title);
  const isNew = useIsNewTitle(game, row.participant, title);
  const detail = rankDetail(tr, row, title, names);
  const lines = playerDetailLines(tr, seatGameDetail(game, row.participant.id), game.rulesSnapshot);
  const guest = row.participant.guestName !== undefined;
  const register = (): void => {
    onClose();
    onRegister(row.participant);
  };
  return (
    <ModalCard placement="bottom" onDismiss={onClose} style={{ paddingTop: 0, paddingHorizontal: 0, maxHeight: MAX_SHEET_HEIGHT }}>
      <SheetHeader title={names.seatName} action={tr.common.close} onAction={onClose} />
      <ScrollView style={{ flexShrink: 1 }} persistentScrollbar>
        <Column gap="lg" paddingX="xl" paddingTop="md">
          <Column gap="xs">
            <Body size="lead" weight="bold">
              {detail.summary}
            </Body>
            {title && detail.earned ? (
              <>
                <TitleHeading earned={detail.earned} rarity={title.rarity} isNew={isNew} />
                <Body muted>{detail.earned.phrase}</Body>
              </>
            ) : null}
          </Column>
          {lines.length > 0 ? (
            <Column>
              <Label heading color={th.colors.textMuted}>
                {tr.end.detail.section}
              </Label>
              {lines.map((line, i) => (
                <DetailRow key={line.label} line={line} last={i === lines.length - 1} />
              ))}
            </Column>
          ) : null}
        </Column>
      </ScrollView>
      {/* Pinned under the lines, as a dialog pins its buttons: saving a guest stays reachable at the largest text tier in any language. */}
      {guest ? (
        <Column paddingX="xl" paddingTop="md">
          <Button label={tr.end.registerWinner(names.seatName)} onPress={register} />
        </Column>
      ) : null}
    </ModalCard>
  );
}

/**
 * The title's name, its rarity in a pill of the ranking's colour, so it does not read as part of the name, and a « Nouveau »
 * pill when the player never received it; read as one: « Revanche, Commun, Nouveau ».
 */
function TitleHeading({ earned, rarity, isNew }: Readonly<TitleHeadingProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = [earned.title, earned.rarity, ...(isNew ? [tr.end.detail.newTitle] : [])].join(', ');
  return (
    <Row align="center" gap="sm" wrap accessible accessibilityLabel={label}>
      <Body weight="semi" style={{ flexShrink: 1 }}>
        {earned.title}
      </Body>
      <Chip label={earned.rarity} colors={{ bg: th.colors.rarity[rarity], fg: th.colors.stage.bg }} />
      {isNew ? <Chip strong label={tr.end.detail.newTitle} /> : null}
    </Row>
  );
}

/** A figure's label and value on one line, read as one: « Meilleur score : 70 ». */
function DetailRow({ line, last }: Readonly<DetailRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row
      accessible
      accessibilityLabel={tr.common.labelled(line.label, line.value)}
      align="center"
      justify="space-between"
      gap="md"
      paddingY="md"
      style={rowDivider(th, last)}
    >
      <Body muted style={{ flexShrink: 1 }}>
        {line.label}
      </Body>
      <Body weight="bold">{line.value}</Body>
    </Row>
  );
}
