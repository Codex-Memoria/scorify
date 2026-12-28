import React from 'react';
import type { ViewStyle } from 'react-native';
import type { RankingEntry } from '@/domain/game/scoring';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { withAlpha } from '@/theme/color';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import type { PerPlace, Place } from '@/features/play/utils/podiumPlaces';
import { medalOf, STEP_FILLS } from '@/features/play/utils/podiumPlaces';
import { PodiumName } from './PodiumName';
import { PodiumStepAvatar } from './PodiumStepAvatar';

/** What a podium step draws: the seat, its place and the step's height. */
export interface PodiumStepProps {
  readonly row: RankingEntry;
  readonly place: Place;
  readonly height: number;
  readonly label: string;
  /** What a screen reader says for the step: « 1er : Ana ». */
  readonly rankLabel: string;
  /** Whether the total is written under the place. */
  readonly showsTotal: boolean;
  /** The gap to the first place, or the sole leader's lead: « 6 pts derrière »; none on the final podium. */
  readonly gap: string | undefined;
  /** What the first place is called during a game, « En tête »; none on the final podium. */
  readonly leadLabel: string | undefined;
  /** Opens the seat's detail from its avatar; none during a game. */
  readonly onOpen: (() => void) | undefined;
}

/** How much of its metal tints a step's fill and edges; the winner's step is tinted, the others stay translucent white. */
const METAL_FILL_ALPHA = 0.14;
const METAL_EDGE_ALPHA = 0.55;
/** The metal band on top of each step, the podium's only mark of gold, silver and bronze. */
const METAL_TOP_PT = 6;
const STEP_EDGE_PT = 1;
const RANK_SIZES_PT: PerPlace<number> = [44, 32, 28];

/**
 * A step of the podium: dark under a band of its place's metal, with the place, the total (a finish
 * order's place says it, so none) and, during a game, the gap to the first inside. The crown over the avatar is the stage's (PodiumStage).
 */
export function PodiumStep({
  row,
  place,
  height,
  label,
  rankLabel,
  showsTotal,
  gap,
  leadLabel,
  onOpen,
}: Readonly<PodiumStepProps>): React.JSX.Element {
  const th = useTheme();
  const { stage } = th.colors;
  const metal = medalOf(stage, place);
  const lead = row.rank === 1;
  const note = lead ? leadLabel : gap;
  return (
    <>
      <PodiumStepAvatar row={row} first={place === 0} label={label} onOpen={onOpen} />
      <PodiumName place={place} label={label} />
      <Column align="center" gap="xxs" paddingTop="md" style={stepFrame(th, place, height)} accessible accessibilityLabel={rankLabel}>
        <Title size={{ pt: RANK_SIZES_PT[place] }} color={metal}>
          {row.rank}
        </Title>
        {showsTotal ? <Score value={row.total} size={place === 0 ? 'lead' : 'body'} color={stage.text} /> : null}
        {note ? (
          <Body size="footnote" weight={lead ? 'bold' : 'regular'} color={lead ? stage.highlight : stage.muted} numberOfLines={1}>
            {note}
          </Body>
        ) : null}
      </Column>
    </>
  );
}

/** The step's body: its fill, edged in its place's metal under a thicker band of it, rounded at the top. */
function stepFrame(th: Theme, place: Place, height: number): ViewStyle {
  const metal = medalOf(th.colors.stage, place);
  return {
    width: '100%',
    minHeight: height,
    backgroundColor: STEP_FILLS[place] ?? withAlpha(metal, METAL_FILL_ALPHA),
    borderWidth: STEP_EDGE_PT,
    borderColor: withAlpha(metal, METAL_EDGE_ALPHA),
    borderTopWidth: METAL_TOP_PT,
    borderTopColor: metal,
    borderTopLeftRadius: th.radius.cardInner,
    borderTopRightRadius: th.radius.cardInner,
  };
}
