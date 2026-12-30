import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { Column } from './Column';
import { Row } from './Row';
import { SheetDragZone } from './SheetDragZone';
import { SheetGrabber } from './SheetGrabber';
import { useSheetTitleRef } from './SheetTitleProvider';
import type { Tone } from './tone';
import { useTextScale } from './useTextScale';

/** A sheet's title, its text action, and what goes under them. */
export interface SheetHeaderProps {
  readonly title: React.ReactNode;
  readonly action: string;
  readonly onAction: () => void;
  readonly tone?: Extract<Tone, 'surface' | 'hero'>;
  /** Shown before the action, such as a timer. */
  readonly trailing?: React.ReactNode;
  /** On a page, which no swipe closes, the header has no grabber. */
  readonly isPage?: boolean | undefined;
  readonly children?: React.ReactNode;
}

interface HeaderPartProps extends Pick<SheetHeaderProps, 'title' | 'action' | 'onAction' | 'trailing'> {
  readonly onHero: boolean;
}

/**
 * Title row of a bottom sheet: grabber, title and a text action (Close, Cancel) on the sheet or the dark band; at the largest text tier the
 * action goes above the title, so the two never crush each other and focus follows the reading order (decision 0014). On the sheet, a line
 * like the footer's marks where the content scrolls out of sight, so its text never reads as part of the title.
 */
export function SheetHeader({
  title,
  action,
  onAction,
  tone = 'surface',
  trailing,
  isPage = false,
  children,
}: Readonly<SheetHeaderProps>): React.JSX.Element {
  const th = useTheme();
  const isOnHero = tone === 'hero';
  const isStacked = useTextScale() === 'largest';
  const part = { title, action, onAction, trailing, onHero: isOnHero };
  return (
    <View
      style={[
        { paddingBottom: th.space.sm },
        isOnHero
          ? { backgroundColor: th.colors.hero }
          : { backgroundColor: th.colors.surface, borderBottomWidth: 1, borderBottomColor: th.colors.border },
      ]}
    >
      <SheetDragZone>
        <View>
          {isPage ? null : <SheetGrabber onHero={isOnHero} />}
          {isStacked ? <StackedTitleRow {...part} /> : <TitleRow {...part} />}
        </View>
      </SheetDragZone>
      {children}
    </View>
  );
}

function TitleRow({ title, onHero, ...actions }: Readonly<HeaderPartProps>): React.JSX.Element {
  return (
    <Row justify="space-between" align="center" gap="md" paddingTop="md" paddingX="xl" paddingBottom="xs">
      <SheetTitle title={title} onHero={onHero} oneLine />
      <SheetActions {...actions} onHero={onHero} />
    </Row>
  );
}

function StackedTitleRow({ title, onHero, ...actions }: Readonly<HeaderPartProps>): React.JSX.Element {
  return (
    <Column paddingTop="md" paddingX="xl" paddingBottom="xs">
      <Row justify="flex-end">
        <SheetActions {...actions} onHero={onHero} />
      </Row>
      <SheetTitle title={title} onHero={onHero} />
    </Column>
  );
}

interface SheetTitleProps extends Pick<HeaderPartProps, 'title' | 'onHero'> {
  /** Beside the action, a text title shrinks to one line, so « Manche » never parts from its « 1 » (decision 0014). */
  readonly oneLine?: boolean;
}

function SheetTitle({ title, onHero, oneLine }: Readonly<SheetTitleProps>): React.JSX.Element {
  const th = useTheme();
  const titleRef = useSheetTitleRef();
  return (
    <View style={{ flexShrink: 1 }}>
      {typeof title === 'string' ? (
        <Title
          ref={titleRef}
          accessibilityRole="header"
          size="headline"
          color={onHero ? th.colors.onHero : undefined}
          numberOfLines={oneLine ? 1 : undefined}
          adjustsFontSizeToFit={oneLine}
        >
          {title}
        </Title>
      ) : (
        title
      )}
    </View>
  );
}

function SheetActions({ action, onAction, trailing, onHero }: Readonly<Omit<HeaderPartProps, 'title'>>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row align="center" gap="sm">
      {trailing}
      <Tappable
        onPress={onAction}
        accessibilityRole="button"
        style={{ minHeight: th.size.touch, justifyContent: 'center', paddingLeft: th.space.md }}
      >
        <Body size="callout" weight="semi" color={onHero ? th.colors.onHero : th.colors.accent}>
          {action}
        </Body>
      </Tappable>
    </Row>
  );
}
