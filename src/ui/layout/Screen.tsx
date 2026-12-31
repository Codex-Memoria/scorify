import React, { useRef } from 'react';
import type { ScrollViewInstance, ViewStyle } from 'react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { NumberEntryKeys } from '@/ui/keyboard/NumberEntryKeys';
import { useNumberEntryControl } from '@/ui/keyboard/NumberEntryProvider';
import { useIsPadShortOfRoom } from '@/ui/keyboard/useIsPadShortOfRoom';
import type { Theme } from '@/theme/theme.types';
import { FocusedFieldProvider } from './FocusedFieldProvider';
import { KeyboardPadding } from './KeyboardPadding';
import { ScrollIntoViewProvider } from './ScrollIntoViewProvider';
import { scrollIntoView } from './scrollIntoView';
import type { SpacingProps } from './spacingStyle';
import { spacingStyle } from './spacingStyle';
import { useIsOnTabBar } from './TabBarProvider';
import { useRevealFocusedField } from './useRevealFocusedField';
import { useStatusBarHeight } from './useStatusBarHeight';
import type { Tone } from './tone';

/** A page's fixed bands, its content and how the content is spaced, in steps of the theme scale. */
export interface ScreenProps extends SpacingProps {
  readonly children: React.ReactNode;
  /** Stays above the content: a Hero or a SheetHeader. */
  readonly header?: React.ReactNode;
  /** Stays below the content: a Footer or a bar of actions. */
  readonly footer?: React.ReactNode;
  readonly tone?: ScreenTone;
  /** Scrolls the content; a tap still reaches a button while the keyboard is up, and a field that reports its focus stays above the footer. */
  readonly scroll?: boolean;
  /** The scroll view's handle, for a screen that scrolls a field into view; only with `scroll`. */
  readonly scrollRef?: React.Ref<ScrollViewInstance>;
  /** The place among `children` of the one that stays at the top once the content scrolls past it; only with `scroll`. */
  readonly pinnedChild?: number | undefined;
  /** Keeps the focused field and the footer above the keyboard, the phone's or the app's own, which shows under the footer. */
  readonly avoidKeyboard?: boolean;
  /** Pads the content below the status bar, for a screen without a Hero. */
  readonly insetTop?: boolean;
}

/** The page background, a sheet's surface, or the dark stage of the podium and the end screen. */
export type ScreenTone = Extract<Tone, 'page' | 'surface' | 'stage'>;

interface FooterAboveKeysProps {
  readonly children: React.ReactNode;
}

interface ScreenFrameProps {
  readonly background: string;
  readonly avoidKeyboard: boolean;
  readonly children: React.ReactNode;
}

interface ScreenBodyProps {
  readonly scroll: boolean;
  readonly scrollRef: React.Ref<ScrollViewInstance> | undefined;
  readonly pinnedChild: number | undefined;
  /** Whether a footer sits under the content, which then clears the system's navigation bar. */
  readonly hasFooter: boolean;
  readonly style: ViewStyle;
  readonly children: React.ReactNode;
}

/** A page of the app: its background, a fixed header and footer, and its spaced content (decision 0007). */
export function Screen({
  children,
  header,
  footer,
  tone = 'page',
  scroll = false,
  scrollRef,
  pinnedChild,
  avoidKeyboard = false,
  insetTop = false,
  ...spacing
}: Readonly<ScreenProps>): React.JSX.Element {
  const th = useTheme();
  const statusBarHeight = useStatusBarHeight();
  const content = contentStyle(th.space, spacing, insetTop ? statusBarHeight : 0);
  return (
    <ScreenFrame background={backgroundOf(th, tone)} avoidKeyboard={avoidKeyboard}>
      {header}
      <ScreenBody scroll={scroll} scrollRef={scrollRef} pinnedChild={pinnedChild} hasFooter={Boolean(footer)} style={content}>
        {children}
      </ScreenBody>
      {avoidKeyboard ? <FooterAboveKeys>{footer}</FooterAboveKeys> : footer}
      {avoidKeyboard ? <NumberEntryKeys /> : null}
    </ScreenFrame>
  );
}

/** The footer of a page with number keys: away while they need its room, and deaf to the second tap of a finger that just closed them. */
function FooterAboveKeys({ children }: Readonly<FooterAboveKeysProps>): React.JSX.Element | null {
  const isPadShortOfRoom = useIsPadShortOfRoom();
  const { isPadJustGone } = useNumberEntryControl();
  if (isPadShortOfRoom) return null;

  return <View onStartShouldSetResponderCapture={isPadJustGone}>{children}</View>;
}

/** The content's padding and gap, pushed down by `topInsetPt` below the status bar. */
function contentStyle(space: Readonly<Theme['space']>, spacing: Readonly<SpacingProps>, topInsetPt: number): ViewStyle {
  const style = spacingStyle(space, spacing);
  if (topInsetPt === 0) return style;
  const topStep = spacing.paddingTop ?? spacing.paddingY ?? spacing.padding;
  return { ...style, paddingTop: topInsetPt + (topStep === undefined ? 0 : space[topStep]) };
}

function backgroundOf(th: Theme, tone: ScreenTone): string {
  if (tone === 'surface') return th.colors.surface;
  if (tone === 'stage') return th.colors.stage.bg;
  return th.colors.bg;
}

/**
 * The page's frame. Not collapsable: React Native would otherwise move the header, the scroll view and the footer up into
 * an iOS sheet's native container, where react-native-screens stretches the scroll view over the whole sheet.
 */
function ScreenFrame({ background, avoidKeyboard, children }: Readonly<ScreenFrameProps>): React.JSX.Element {
  const style: ViewStyle = { flex: 1, backgroundColor: background };
  if (avoidKeyboard) return <KeyboardPadding style={style}>{children}</KeyboardPadding>;

  return (
    <View style={style} collapsable={false}>
      {children}
    </View>
  );
}

function ScreenBody({ scroll, scrollRef, pinnedChild, hasFooter, style, children }: Readonly<ScreenBodyProps>): React.JSX.Element {
  if (scroll) {
    return (
      <ScrollingBody scrollRef={scrollRef} pinnedChild={pinnedChild} hasFooter={hasFooter} style={style}>
        {children}
      </ScrollingBody>
    );
  }
  return <View style={[{ flex: 1 }, style]}>{children}</View>;
}

/** The scroll view, which keeps the field being typed in above the footer (see `useRevealFocusedField`) and can bring a view into sight. */
function ScrollingBody({ scrollRef, pinnedChild, hasFooter, style, children }: Readonly<Omit<ScreenBodyProps, 'scroll'>>): React.JSX.Element {
  const scroller = useRef<ScrollViewInstance>(null);
  const reveal = useRevealFocusedField(scroller);
  const isOnTabBar = useIsOnTabBar();
  const navigationBarPt = useSafeAreaInsets().bottom;
  const coveredBottomPt = hasFooter || isOnTabBar ? 0 : navigationBarPt;
  return (
    <FocusedFieldProvider tracker={reveal.tracker}>
      <ScrollIntoViewProvider scrollIntoView={(view) => scrollIntoView(scroller.current, view, coveredBottomPt)}>
        <ScrollView
          ref={(node) => {
            scroller.current = node;
            setRef(scrollRef, node);
          }}
          contentContainerStyle={style}
          stickyHeaderIndices={pinnedChild === undefined ? [] : [pinnedChild]}
          keyboardShouldPersistTaps="handled"
          onLayout={reveal.onViewportLayout}
        >
          {children}
        </ScrollView>
      </ScrollIntoViewProvider>
    </FocusedFieldProvider>
  );
}

/** Hands a node to a ref of either kind, for a view that two owners hold. */
function setRef<T>(ref: React.Ref<T> | undefined, node: T | null): void {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}
