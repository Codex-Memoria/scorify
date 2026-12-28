import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import type { RankingEntry } from '@/domain/game/scoring';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { Row } from '@/ui/layout/Row';
import type { PerPlace, Place, PodiumEntry } from '@/features/play/utils/podiumPlaces';
import { hasEmptyStep, PODIUM_SLOT_ORDER, placeOfRank, STEP_FILLS } from '@/features/play/utils/podiumPlaces';
import { PodiumCrown } from './PodiumCrown';
import { PodiumStep } from './PodiumStep';

/** Whether the podium stands during a game, which names the leader « En tête » and each gap, or once it is over, which names neither. */
export type PodiumPhase = 'live' | 'final';

/** The ranking, first place first, of which the stage stands the first three, and when the podium stands. */
export interface PodiumStageProps {
  readonly entries: readonly PodiumEntry[];
  readonly phase: PodiumPhase;
  /** Opens a seat's detail from its avatar; left out during a game, where the podium opens nothing. */
  readonly onOpenSeat?: (row: RankingEntry) => void;
}

interface PodiumSlotProps {
  readonly entry: PodiumEntry | undefined;
  readonly place: Place;
  readonly phase: PodiumPhase;
  readonly onOpenSeat: PodiumStageProps['onOpenSeat'];
  /** Whether a place nobody holds is drawn as an empty step: with two seats, one lacks; with one, the slots stay clear. */
  readonly drawsEmpty: boolean;
}

interface EmptyStepProps {
  readonly place: Place;
}

/** The steps rise one after the other, the third first and the winner last. */
const STEP_ENTER_DELAYS_MS: PerPlace<number> = [350, 150, 0];
const STEP_ENTER_MS = 450;

/** Least height of the stage the steps stand on, room for the winner's avatar and crown included; large text grows it. */
const PODIUM_HEIGHT_PT = 258;
/**
 * Step heights by place (1st, 2nd, 3rd), low enough for the ranking list to start above the footer at ×1
 * on 360 × 740; the third still holds its place and total, and a step grows with its content.
 */
const STEP_HEIGHTS_PT: PerPlace<number> = [128, 100, 84];
const STEP_GAP: SpaceToken = 'sm';
const FLOOR_LINE_HEIGHT_PT = 2;
/** The first three places on their steps, and what they stand on. */
export function PodiumStage({ entries, phase, onOpenSeat }: Readonly<PodiumStageProps>): React.JSX.Element {
  return (
    <View>
      <Row align="flex-end" gap={STEP_GAP} paddingX="xl" style={{ minHeight: PODIUM_HEIGHT_PT }}>
        {PODIUM_SLOT_ORDER.map((place) => (
          <PodiumSlot
            key={entries[place]?.row.participant.id ?? place}
            entry={entries[place]}
            place={place}
            phase={phase}
            onOpenSeat={onOpenSeat}
            drawsEmpty={hasEmptyStep(entries.length)}
          />
        ))}
      </Row>
      <PodiumFloor />
    </View>
  );
}

/**
 * A place of the podium: its step, or, in a podium of two, the empty one: greyed, with no avatar, name or
 * number, in the place and at the height of the step it stands for, and hidden from screen readers.
 */
function PodiumSlot({ entry, place, phase, onOpenSeat, drawsEmpty }: Readonly<PodiumSlotProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  if (!entry) return drawsEmpty ? <EmptyStep place={place} /> : <View style={{ flex: 1 }} />;
  const { row, gap, showsTotal } = entry;
  // The final podium names no leader and no gap: the steps' heights and totals say them.
  const live = phase !== 'final';
  const tier = placeOfRank(row.rank);
  const label = name(row.participant);
  return (
    <Animated.View
      entering={FadeInUp.delay(STEP_ENTER_DELAYS_MS[place]).duration(STEP_ENTER_MS)}
      style={{ flex: 1, alignItems: 'center', gap: th.space[STEP_GAP] }}
    >
      <PodiumCrown place={tier} />
      <PodiumStep
        row={row}
        place={tier}
        height={STEP_HEIGHTS_PT[tier]}
        label={label}
        rankLabel={tr.common.rankLabel(tr.format.ordinal(row.rank), label)}
        showsTotal={showsTotal}
        gap={live ? gap : undefined}
        leadLabel={live ? tr.game.leading : undefined}
        onOpen={onOpenSeat && (() => onOpenSeat(row))}
      />
    </Animated.View>
  );
}

/** The step of a place nobody holds: the fill the step would have, at the theme's disabled opacity, rising with the others and carrying no mark. */
function EmptyStep({ place }: Readonly<EmptyStepProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Animated.View aria-hidden entering={FadeInUp.delay(STEP_ENTER_DELAYS_MS[place]).duration(STEP_ENTER_MS)} style={{ flex: 1 }}>
      <View
        style={{
          minHeight: STEP_HEIGHTS_PT[place],
          backgroundColor: STEP_FILLS[place],
          opacity: th.opacity.disabled,
          borderTopLeftRadius: th.radius.cardInner,
          borderTopRightRadius: th.radius.cardInner,
        }}
      />
    </Animated.View>
  );
}

/** What the steps stand on: a highlight line. */
function PodiumFloor(): React.JSX.Element {
  const th = useTheme();
  return <View style={{ height: FLOOR_LINE_HEIGHT_PT, backgroundColor: th.colors.stage.highlight, marginHorizontal: th.space.xl }} />;
}
