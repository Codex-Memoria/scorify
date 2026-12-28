import React, { forwardRef } from 'react';
import { View } from 'react-native';
import type { HostInstance, StyleProp, TextStyle } from 'react-native';
import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import type { RankingEntry } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { useT } from '@/i18n';
import { PodiumCrown } from '@/features/play/components/PodiumCrown';
import type { PerPlace } from '@/features/play/utils/podiumPlaces';
import { hasEmptyStep, PODIUM_PLACES, PODIUM_SLOT_ORDER, placeOfRank } from '@/features/play/utils/podiumPlaces';
import { shareSubtitle, shareWritesPointsUnit } from '@/features/play/utils/endScreenLabels';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { Body } from '@/ui/typography/Body';
import { Column } from '@/ui/layout/Column';
import { Logo } from '@/ui/brand/Logo';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';

/** The finished game the image tells, its ranking and the title each seat earned. */
export interface ShareCardProps {
  readonly game: FinishedGame;
  readonly ranking: readonly RankingEntry[];
  readonly titles: readonly EarnedTitle[];
}

interface PlaceProps {
  readonly row: RankingEntry;
  /** The seat's title, none for a seat that earned no title. */
  readonly title: EarnedTitle | undefined;
  /** Whether the total is written with its unit (shareWritesPointsUnit) rather than as a bare figure. */
  readonly withUnit: boolean;
}

interface PodiumRowProps extends Pick<PlaceProps, 'withUnit'> {
  /** The ranking's first three seats, first place first. */
  readonly podium: readonly RankingEntry[];
  readonly titleBySeat: ReadonlyMap<EarnedTitle['participantId'], EarnedTitle>;
}

interface TotalProps extends Omit<PlaceProps, 'title'> {
  readonly ink: string;
}

interface EmptyPlaceProps {
  /** The place nobody holds, 1-based. */
  readonly rank: number;
}

interface SeatTitleProps {
  readonly title: EarnedTitle | undefined;
  readonly style?: StyleProp<TextStyle>;
}

// The card is an image, the same size whatever the device: its dimensions are fixed points.
/** Width of the card in points; captured at the screen's pixel ratio. */
const SHARE_CARD_WIDTH_PT = 360;
/** The card is shared as an image of a fixed size: the phone's text size leaves it as designed. */
const IMAGE_TEXT_SCALE = 1;
const LOGO_SIZE_PT = 22;
const STEP_WIDTH_PT = 96;
/** The name stays inside its step, with a little air on both sides. */
const STEP_NAME_MAX_WIDTH_PT = 92;
/** Step heights by place (1st, 2nd, 3rd), the third and after alike through placeOfRank. */
const STEP_HEIGHTS_PT: PerPlace<number> = [96, 72, 56];
const WINNER_AVATAR_PT = 56;
const PLACE_AVATAR_PT = 44;
/** Room for « 10e » in the 13 pt mono face. */
const RANK_WIDTH_PT = 28;

/**
 * The image shared after a game: theme colours, logo, game and date, the top three on podium steps and
 * the others below, each with the title it earned. Rendered off screen, then captured.
 */
export const ShareCard = forwardRef<HostInstance, ShareCardProps>(function ShareCard({ game, ranking, titles }, ref) {
  const th = useTheme();
  const tr = useT();
  const titleBySeat = new Map(titles.map((title) => [title.participantId, title]));
  const podium = ranking.slice(0, PODIUM_PLACES);
  const others = ranking.slice(PODIUM_PLACES);
  const withUnit = shareWritesPointsUnit(game.rulesSnapshot);

  return (
    <View
      ref={ref}
      collapsable={false}
      style={{ width: SHARE_CARD_WIDTH_PT, backgroundColor: th.colors.hero, padding: th.space.xl, gap: th.space.lg }}
    >
      <Row justify="space-between" align="center">
        <Logo sizePt={LOGO_SIZE_PT} color={th.colors.onHero} />
        <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="footnote" weight="semi" color={th.colors.heroMuted}>
          {tr.format.shortDate(game.endedAt)}
        </Body>
      </Row>

      <Column gap="xxs">
        <Title maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="headline" color={th.colors.onHero}>
          {game.name}
        </Title>
        <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="small" color={th.colors.heroMuted}>
          {shareSubtitle(tr, game)}
        </Body>
      </Column>

      <PodiumRow podium={podium} titleBySeat={titleBySeat} withUnit={withUnit} />

      {others.length > 0 ? (
        <Column gap="sm">
          {others.map((r) => (
            <OtherPlace key={r.participant.id} row={r} title={titleBySeat.get(r.participant.id)} withUnit={withUnit} />
          ))}
        </Column>
      ) : null}

      <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="caption" color={th.colors.heroMuted} style={{ textAlign: 'center' }}>
        {tr.share.footer}
      </Body>
    </View>
  );
});

/** The top three on their steps in screen order, 2nd, 1st, 3rd; with two seats the place nobody holds is drawn empty. */
function PodiumRow({ podium, titleBySeat, withUnit }: Readonly<PodiumRowProps>): React.JSX.Element {
  const steps = PODIUM_SLOT_ORDER.map((place) => ({ place, row: podium[place] })).filter(({ row }) => row || hasEmptyStep(podium.length));
  return (
    <Row align="flex-end" justify="center" gap="sm">
      {steps.map(({ place, row }) =>
        row ? (
          <PodiumPlace key={row.participant.id} row={row} title={titleBySeat.get(row.participant.id)} withUnit={withUnit} />
        ) : (
          <EmptyPlace key={`empty-${place + 1}`} rank={place + 1} />
        )
      )}
    </Row>
  );
}

/** A seat of the top three: its avatar, name and title over a step as high as its place. */
function PodiumPlace({ row, title, withUnit }: Readonly<PlaceProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const first = row.rank === 1;
  const ink = first ? th.colors.stage.onHighlight : th.colors.onHero;
  return (
    <Column align="center" gap="sm" style={{ width: STEP_WIDTH_PT }}>
      <PodiumCrown place={placeOfRank(row.rank)} />
      <ParticipantAvatar seat={row.participant} size={first ? WINNER_AVATAR_PT : PLACE_AVATAR_PT} />
      <Column align="center" gap="xxs">
        <Body
          maxFontSizeMultiplier={IMAGE_TEXT_SCALE}
          size="small"
          weight="bold"
          color={th.colors.onHero}
          numberOfLines={1}
          style={{ maxWidth: STEP_NAME_MAX_WIDTH_PT }}
        >
          {name(row.participant)}
        </Body>
        <SeatTitle title={title} style={{ maxWidth: STEP_NAME_MAX_WIDTH_PT, textAlign: 'center' }} />
      </Column>
      <Column
        align="center"
        paddingTop="sm"
        gap="xxs"
        style={{
          width: '100%',
          height: STEP_HEIGHTS_PT[placeOfRank(row.rank)],
          borderTopLeftRadius: th.radius.control,
          borderTopRightRadius: th.radius.control,
          backgroundColor: first ? th.colors.stage.highlight : th.colors.heroSoft,
        }}
      >
        <Title maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="title" color={ink}>
          {tr.format.ordinal(row.rank)}
        </Title>
        <ShareTotal row={row} withUnit={withUnit} ink={ink} />
      </Column>
    </Column>
  );
}

/** The step of a place nobody holds, at its height and width: greyed, with no avatar, name or number, hidden from screen readers. */
function EmptyPlace({ rank }: Readonly<EmptyPlaceProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      aria-hidden
      style={{
        width: STEP_WIDTH_PT,
        height: STEP_HEIGHTS_PT[placeOfRank(rank)],
        borderTopLeftRadius: th.radius.control,
        borderTopRightRadius: th.radius.control,
        backgroundColor: th.colors.heroSoft,
        opacity: th.opacity.disabled,
      }}
    />
  );
}

/** A seat after the podium, in one row: its place, its name over its title, and its total. */
function OtherPlace({ row, title, withUnit }: Readonly<PlaceProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  return (
    <Row align="center" gap="md">
      <Score maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="small" bold color={th.colors.heroMuted} style={{ width: RANK_WIDTH_PT }}>
        {tr.format.ordinal(row.rank)}
      </Score>
      <Column flex={1} gap="xxs">
        <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="body" weight="semi" color={th.colors.onHero} numberOfLines={1}>
          {name(row.participant)}
        </Body>
        <SeatTitle title={title} />
      </Column>
      <ShareTotal row={row} withUnit={withUnit} ink={th.colors.onHero} />
    </Row>
  );
}

/**
 * The name of a seat's title, nothing when the seat earned none. It wraps so that no word of it is
 * lost: the card has no fixed height. The header's muted ink is the one measured on the card's ground;
 * a rarity colour is not (the Candy header fails it).
 */
function SeatTitle({ title, style }: Readonly<SeatTitleProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  if (!title) return null;
  return (
    <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="caption" weight="semi" color={th.colors.heroMuted} style={style}>
      {tr.titles.names[title.id]}
    </Body>
  );
}

/** A seat's total: a bare figure, or with its unit where the card's place is an ordinal and « 3 pts » cannot be read as a place. */
function ShareTotal({ row, withUnit, ink }: Readonly<TotalProps>): React.JSX.Element {
  const tr = useT();
  if (!withUnit) return <Score maxFontSizeMultiplier={IMAGE_TEXT_SCALE} value={row.total} size="body" bold color={ink} />;
  return (
    <Body maxFontSizeMultiplier={IMAGE_TEXT_SCALE} size="body" weight="bold" color={ink}>
      {tr.common.points(row.total)}
    </Body>
  );
}
