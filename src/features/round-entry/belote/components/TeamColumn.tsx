import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { TeamSide } from '@/domain/rulesets/belote/belote';
import { MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import type { AnnouncementAction, AnnouncementOffer, TeamColumnModel } from '@/features/round-entry/belote/utils/beloteSheet';
import type { TeamNameFit } from '@/features/round-entry/belote/utils/teamNameFit';
import { BandButton } from '@/features/round-entry/components/BandButton';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Pressable } from '@/ui/buttons/Pressable';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { lineHeightOf } from '@/ui/typography/textSize';
import { Tappable } from '@/ui/buttons/Tappable';

/** What a team's column shows, and the room its name shares with the other team's; none when the columns stack. */
export interface TeamColumnProps extends TeamColumnModel {
  readonly nameFit: TeamNameFit | undefined;
}

interface TeamNameProps {
  readonly name: string;
  readonly ink: string;
  readonly fit: TeamNameFit | undefined;
}

interface AnnouncementButtonProps {
  readonly team: string;
  readonly offer: AnnouncementOffer;
}

interface HeldAnnouncementsProps {
  readonly team: string;
  readonly held: readonly AnnouncementAction[];
}

interface HeldChipProps {
  readonly team: string;
  readonly held: AnnouncementAction;
}

interface TeamScoreProps {
  readonly score: number | undefined;
  readonly total: number;
}

/**
 * A team's column: its colour band with « Prend ? », the announcements it can add and those it holds,
 * and what it scores on this deal with its running total.
 */
export function TeamColumn({
  team,
  name,
  nameFit,
  role,
  onTake,
  offers,
  held,
  announcementsFull,
  bonus,
  score,
  total,
}: Readonly<TeamColumnProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const band = playerColor(th, team.color);
  const roleText = roleTextOf(tr, role);
  const isStacked = useTextScale() === 'largest';
  return (
    <Card style={{ flex: isStacked ? undefined : 1, overflow: 'hidden' }}>
      <Column gap="sm" padding="md" style={{ backgroundColor: band.bg }}>
        <Row wrap align="center" gap="sm">
          <SeatAvatars seat={team} size={th.size.avatarSm} />
          <TeamName name={name} ink={band.fg} fit={nameFit} />
        </Row>
        <BandButton label={roleText} name={name} isOn={role === 'taker'} onPress={onTake} />
      </Column>
      <Column gap="sm" padding="md" style={{ flexGrow: 1 }}>
        <Row align="baseline" gap="sm">
          <Label color={th.colors.textMuted} style={{ flex: 1 }}>
            {tr.belote.announcements}
          </Label>
          <Score size="callout">{`+${bonus}`}</Score>
        </Row>
        {offers.map((o) => (
          <AnnouncementButton key={o.key} team={name} offer={o} />
        ))}
        <HeldAnnouncements team={name} held={held} />
        {announcementsFull ? (
          <Body size="footnote" muted>
            {tr.belote.mostAnnouncements(MOST_ANNOUNCEMENTS)}
          </Body>
        ) : null}
      </Column>
      <TeamScore score={score} total={total} />
    </Card>
  );
}

/** The team's name, whole, on as many lines as the other team's so that the buttons under them stay level. */
function TeamName({ name, ink, fit }: Readonly<TeamNameProps>): React.JSX.Element {
  const th = useTheme();
  const { fontScale } = useWindowDimensions();
  const lineHeightPt = lineHeightOf(th.type.titleMedium, 'normal') * Math.min(fontScale, fit?.maxScale ?? fontScale);
  return (
    // On a view: a title's own height counts the room its glyphs take, which its margins give back.
    <View style={{ flexShrink: 1, minHeight: fit ? fit.lines * lineHeightPt : undefined }}>
      <Title size="titleMedium" color={ink} maxFontSizeMultiplier={fit?.maxScale}>
        {name}
      </Title>
    </View>
  );
}

function roleTextOf(tr: Dict, role: TeamSide | undefined): string {
  if (role === undefined) return tr.belote.take;
  return role === 'taker' ? tr.belote.taker : tr.belote.defense;
}

/** Adds one announcement to a team; the belote stands out, as the one players call aloud. */
function AnnouncementButton({ team, offer }: Readonly<AnnouncementButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { key, points, disabled, onPress } = offer;
  const belote = key === 'belote';
  const label = tr.belote.announcementNames[key];
  return (
    <Tappable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={tr.belote.addAnnouncement(label, team)}
      style={{
        minHeight: th.size.touch,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: th.space.xs,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.control,
        borderWidth: 1,
        borderColor: belote ? th.colors.primary : th.colors.inputBorder,
        backgroundColor: belote ? th.colors.primaryTint : th.colors.surface,
      }}
    >
      <Body size="small" weight={belote ? 'bold' : 'medium'} style={{ flexShrink: 1 }}>
        {label}
      </Body>
      <Score size="footnote" color={th.colors.textMuted}>
        {String(points)}
      </Score>
    </Tappable>
  );
}

/** The announcements a team holds, each taken back by a press, or a note while it holds none. */
function HeldAnnouncements({ team, held }: Readonly<HeldAnnouncementsProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row wrap align="center" gap="xs" style={{ minHeight: th.size.touch }}>
      {held.length === 0 ? (
        <Body size="footnote" muted>
          {tr.belote.noAnnouncement}
        </Body>
      ) : null}
      {held.map((h, i) => (
        <HeldChip key={`${h.key}-${i}`} team={team} held={h} />
      ))}
    </Row>
  );
}

function HeldChip({ team, held }: Readonly<HeldChipProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = tr.belote.announcementNames[held.key];
  return (
    <Pressable
      onPress={held.onPress}
      accessibilityRole="button"
      accessibilityLabel={tr.belote.removeAnnouncement(label, team)}
      style={{
        minHeight: th.size.touch,
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.xs,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.pill,
        backgroundColor: th.colors.selected.bg,
      }}
    >
      <Body size="footnote" weight="bold" color={th.colors.selected.fg}>
        {label}
      </Body>
      <Body size="footnote" weight="bold" color={th.colors.selected.fg} aria-hidden>
        ×
      </Body>
    </Pressable>
  );
}

/** What the team scores on this deal, « — » until a team takes, and its total after it. */
function TeamScore({ score, total }: Readonly<TeamScoreProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <View style={{ alignItems: 'center', gap: th.space.xxs, padding: th.space.md, borderTopWidth: 1, borderTopColor: th.colors.border }}>
      <Label color={th.colors.textMuted}>{tr.belote.score}</Label>
      <Score size="heading" color={score === undefined ? th.colors.placeholder : th.colors.text}>
        {score === undefined ? '—' : tr.format.score(score)}
      </Score>
      <Body size="footnote" muted>
        {tr.belote.runningTotal(total)}
      </Body>
    </View>
  );
}
