import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react-native';
import { getCatalogGame } from '@/catalog/entries';
import { guideText } from '@/catalog/guides';
import type { CatalogGame } from '@/catalog/types';
import { ScoringReminder } from '@/features/round-entry/components/ScoringReminder';
import type { CountedSheet } from '@/features/round-entry/utils/scoringReminder';
import { reminderRows } from '@/features/round-entry/utils/scoringReminder';
import { useI18n, useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Tappable } from '@/ui/buttons/Tappable';

/** The catalogue game whose scoring the help explains (undefined for a game made by hand), and whether it is open. */
export interface ScoringHelpProps {
  readonly catalogId: string | undefined;
  /** Who wins under the rules being played, above how to count; undefined where the counting says it. */
  readonly winText: string | undefined;
  readonly open: boolean;
  readonly onToggle: () => void;
  /** The sheet by lines being filled, whose points a reminder gives where the catalogue has one. */
  readonly sheet?: CountedSheet;
  /** Opens the game's full guide. */
  readonly onOpenGuide: (catalogId: string) => void;
}

interface ScoringHelpToggleProps {
  readonly open: boolean;
  readonly onPress: () => void;
}

interface ScoringHelpTextProps {
  readonly game: CatalogGame;
  readonly winText: string | undefined;
  readonly sheet: CountedSheet | undefined;
  readonly onOpenGuide: (catalogId: string) => void;
}

/** How long the scoring text fades in once the help opens. */
const FADE_IN_MS = 180;

/** « Comment compter les points »: how a catalogue game is scored, its reminder or else its text, closed by default; nothing for a game made by hand. */
export function ScoringHelp({ catalogId, winText, open, onToggle, sheet, onOpenGuide }: Readonly<ScoringHelpProps>): React.JSX.Element | null {
  const th = useTheme();
  const game = getCatalogGame(catalogId);
  if (!game) return null;

  return (
    <View style={{ borderRadius: th.radius.card, backgroundColor: th.colors.surfaceAlt, overflow: 'hidden' }}>
      <ScoringHelpToggle open={open} onPress={onToggle} />
      {open ? <ScoringHelpText game={game} winText={winText} sheet={sheet} onOpenGuide={onOpenGuide} /> : null}
    </View>
  );
}

function ScoringHelpToggle({ open, onPress }: Readonly<ScoringHelpToggleProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        minHeight: th.size.control,
        paddingHorizontal: th.space.lg,
        // Takes effect once the title wraps, under larger text.
        paddingVertical: th.space.sm,
      }}
    >
      <BookOpen size={th.size.iconMd} color={th.colors.accent} strokeWidth={th.stroke.bold} />
      <Body size="body" weight="bold" style={{ flex: 1 }}>
        {tr.guide.open}
      </Body>
      <Chevron size={th.size.iconLg} color={th.colors.textMuted} strokeWidth={th.stroke.bold} />
    </Tappable>
  );
}

function ScoringHelpText({ game, winText, sheet, onOpenGuide }: Readonly<ScoringHelpTextProps>): React.JSX.Element {
  const th = useTheme();
  const { tr, locale } = useI18n();
  const reminder = sheet ? reminderRows(tr, locale, game, sheet) : [];
  return (
    <Animated.View entering={FadeIn.duration(FADE_IN_MS)} style={{ paddingHorizontal: th.space.lg, paddingBottom: th.space.md, gap: th.space.sm }}>
      {winText ? (
        <Body size="body" weight="bold">
          {winText}
        </Body>
      ) : null}
      {reminder.length > 0 ? (
        <ScoringReminder rows={reminder} catalogId={game.id} />
      ) : (
        <Body size="body" leading="relaxed">
          {guideText(game, locale).scoringHelp}
        </Body>
      )}
      <Tappable
        onPress={() => onOpenGuide(game.id)}
        accessibilityRole="button"
        hitSlop={th.space.sm}
        style={{ alignSelf: 'flex-start', minHeight: th.size.controlSm, justifyContent: 'center' }}
      >
        <Body size="small" weight="bold" color={th.colors.accent}>
          {tr.guide.fullGuide}
        </Body>
      </Tappable>
    </Animated.View>
  );
}
