import React from 'react';
import type { ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { ExternalLink, Mail } from 'lucide-react-native';
import type { BoxTile } from '@/features/library/utils/boxFacts';
import type { CatalogueFacts } from '@/features/library/utils/gameGuide';
import { ruleChips, winLabel } from '@/features/library/utils/ruleChips';
import type { RuleLine } from '@/features/library/utils/ruleLines';
import { useGameGuideScreen } from '@/features/library/hooks/useGameGuideScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Chip } from '@/ui/display/Chip';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import { NoticeInSight } from '@/ui/feedback/NoticeInSight';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Footer } from '@/ui/layout/Footer';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { Button } from '@/ui/buttons/Button';
import { Tappable } from '@/ui/buttons/Tappable';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { useTextScale } from '@/ui/layout/useTextScale';

interface BoxFactsCardProps {
  readonly credits: string | undefined;
  readonly tiles: readonly BoxTile[];
}

interface BoxFactCardProps {
  readonly tile: BoxTile;
  readonly isStacked: boolean;
}

interface CatalogueSectionsProps {
  readonly facts: CatalogueFacts;
  /** The default rules, which the catalogue's sections surround. */
  readonly defaultRules: React.ReactNode;
  readonly onOpenUrl: (url: string) => void;
  readonly onSendFeedback: (() => void) | undefined;
  readonly feedbackNotice: NoticeContent | undefined;
}

interface UnconfirmedNoteProps {
  readonly onSendFeedback: (() => void) | undefined;
  readonly feedbackNotice: NoticeContent | undefined;
}

interface GuideSectionProps {
  readonly title: string;
  readonly text: string;
}

interface DefaultRulesProps {
  readonly rules: readonly RuleLine[];
  /** Whether the guide offers to change the rules, which its note points to. */
  readonly isEditable: boolean;
}

interface RuleLineRowProps {
  readonly line: RuleLine;
  readonly last: boolean;
}

interface GuideLinkProps {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly onPress: () => void;
}

interface GuideFooterProps {
  readonly onPlay: () => void;
  readonly onEditRules: () => void;
}

/**
 * A game's guide and the ways to play it or change its rules: a catalogue game's box, summary, rules,
 * scoring and variants, or a game made by hand's rules alone.
 */
export default function GameGuideScreen(): React.JSX.Element {
  const tr = useT();
  const { guide, rulesOnly, play, editRules, openUrl, sendFeedback, feedbackNotice, close } = useGameGuideScreen();
  const header = <SheetHeader title={tr.guide.title} action={tr.common.close} onAction={close} />;
  if (!guide) {
    return (
      <Screen tone="surface" header={header} padding="xl">
        <Body muted>{tr.guide.missing}</Body>
      </Screen>
    );
  }

  const { name, defaults, rules, catalogue } = guide;
  const defaultRules = <DefaultRules rules={rules} isEditable={!rulesOnly} />;
  return (
    <Screen
      tone="surface"
      header={header}
      footer={rulesOnly ? undefined : <GuideFooter onPlay={play} onEditRules={editRules} />}
      scroll
      paddingX="xl"
      paddingTop="md"
      paddingBottom="xxxl"
      gap="xl"
    >
      <Column gap="md">
        <Title accessibilityRole="header" size="heading">
          {name}
        </Title>
        <Row wrap gap="sm">
          <Chip strong label={winLabel(tr, defaults)} />
          {ruleChips(tr, defaults).map((chip) => (
            <Chip key={chip} label={chip} />
          ))}
        </Row>
      </Column>
      {catalogue ? (
        <CatalogueSections
          facts={catalogue}
          defaultRules={defaultRules}
          onOpenUrl={openUrl}
          onSendFeedback={sendFeedback}
          feedbackNotice={feedbackNotice}
        />
      ) : (
        defaultRules
      )}
    </Screen>
  );
}

/** What the catalogue writes about its game, around the default rules: the box, the summary, the scoring, the ties, the variants and the official rules. */
function CatalogueSections({ facts, defaultRules, onOpenUrl, onSendFeedback, feedbackNotice }: Readonly<CatalogueSectionsProps>): React.JSX.Element {
  const tr = useT();
  const { game, text, credits, tiles } = facts;
  const { officialRules } = game;
  return (
    <>
      {game.unconfirmed ? <UnconfirmedNote onSendFeedback={onSendFeedback} feedbackNotice={feedbackNotice} /> : null}
      <BoxFactsCard credits={credits} tiles={tiles} />
      <GuideSection title={tr.guide.summary} text={text.summary} />
      {defaultRules}
      <GuideSection title={tr.guide.scoring} text={text.scoringHelp} />
      {text.tieBreak ? <GuideSection title={tr.guide.tieBreak} text={text.tieBreak} /> : null}
      {text.variants ? <GuideSection title={tr.guide.variants} text={text.variants} /> : null}
      {officialRules ? <GuideLink icon={ExternalLink} label={tr.guide.officialRules} onPress={() => onOpenUrl(officialRules)} /> : null}
      <Body size="footnote" muted>
        {tr.guide.disclaimer}
      </Body>
    </>
  );
}

/** A game not confirmed at a table yet says so, and asks for what is wrong or missing (decision 0043). */
function UnconfirmedNote({ onSendFeedback, feedbackNotice }: Readonly<UnconfirmedNoteProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm">
      <Label heading>{tr.catalog.unconfirmed}</Label>
      <Card style={{ padding: th.space.lg, gap: th.space.sm }}>
        <Body size="callout" leading="relaxed">
          {tr.guide.unconfirmedNote}
        </Body>
        {onSendFeedback ? <GuideLink icon={Mail} label={tr.guide.sendFeedback} onPress={onSendFeedback} /> : null}
      </Card>
      {feedbackNotice ? <NoticeInSight {...feedbackNotice} /> : null}
    </Column>
  );
}

/** Changing the rules beside playing: the game becomes the user's own at the first of the two. */
function GuideFooter({ onPlay, onEditRules }: Readonly<GuideFooterProps>): React.JSX.Element {
  const tr = useT();
  const editStyle = useFooterActionStyle();
  const playStyle = useFooterActionStyle(0.4);
  return (
    <Footer>
      <Button label={tr.guide.editRules} variant="secondary" onPress={onEditRules} style={editStyle} />
      <Button label={tr.guide.play} onPress={onPlay} style={playStyle} />
    </Footer>
  );
}

/** One fact, over its value in a third of the row, or beside it on a line of its own when stacked. */
function BoxFactCard({ tile, isStacked }: Readonly<BoxFactCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const layout: ViewStyle = isStacked ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } : { flex: 1 };
  return (
    <Card style={{ ...layout, padding: th.space.md, gap: th.space.xxs }} accessible accessibilityLabel={tr.common.labelled(tile.label, tile.value)}>
      <Label color={th.colors.textMuted}>{tile.label}</Label>
      <Score size="callout" bold>
        {tile.value}
      </Score>
    </Card>
  );
}

function GuideSection({ title, text }: Readonly<GuideSectionProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column gap="sm">
      <Label heading>{title}</Label>
      <Card style={{ padding: th.space.lg }}>
        <Body size="callout" leading="relaxed">
          {text}
        </Body>
      </Card>
    </Column>
  );
}

function DefaultRules({ rules, isEditable }: Readonly<DefaultRulesProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="sm">
      <Label heading>{tr.guide.defaults}</Label>
      <Card style={{ overflow: 'hidden' }}>
        {rules.map((line, i) => (
          <RuleLineRow key={line.label} line={line} last={i === rules.length - 1} />
        ))}
      </Card>
      {isEditable ? (
        <Body size="footnote" muted>
          {tr.guide.defaultsNote}
        </Body>
      ) : null}
    </Column>
  );
}

function RuleLineRow({ line, last }: Readonly<RuleLineRowProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row wrap justify="space-between" columnGap="md" paddingY="md" paddingX="lg" style={rowDivider(th, last)}>
      <Body size="body" muted style={{ flexShrink: 1 }}>
        {line.label}
      </Body>
      <Body size="body" weight="semi" style={{ flexShrink: 1, marginLeft: 'auto', textAlign: 'right' }}>
        {line.value}
      </Body>
    </Row>
  );
}

/** A line that leaves the app: to a page, or to a message to the team. */
function GuideLink({ icon: Icon, label, onPress }: Readonly<GuideLinkProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="link"
      style={{ flexDirection: 'row', alignItems: 'center', gap: th.space.sm, minHeight: th.size.touch }}
    >
      <Icon size={th.size.iconMd} color={th.colors.accent} strokeWidth={th.stroke.bold} />
      <Body weight="bold" color={th.colors.accent}>
        {label}
      </Body>
    </Tappable>
  );
}

/** Who made the game, then its players, playing time and age side by side, as the box gives them. */
function BoxFactsCard({ credits, tiles }: Readonly<BoxFactsCardProps>): React.JSX.Element {
  // A third of the screen breaks « Joueurs » in two at the largest text sizes (decision 0014).
  const isStacked = useTextScale() === 'largest';
  const cards = tiles.map((tile) => <BoxFactCard key={tile.label} tile={tile} isStacked={isStacked} />);
  return (
    <Column gap="md">
      {credits ? (
        <Body size="small" muted>
          {credits}
        </Body>
      ) : null}
      {isStacked ? <Column gap="sm">{cards}</Column> : <Row gap="sm">{cards}</Row>}
    </Column>
  );
}
