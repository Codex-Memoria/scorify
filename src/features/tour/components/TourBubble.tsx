import React, { useEffect, useRef, useState } from 'react';
import type { HostInstance, ViewStyle } from 'react-native';
import { ScrollView, View } from 'react-native';
import type { TourLayerModel } from '@/features/tour/hooks/useTourLayer';
import { BubbleArrow } from '@/ui/layout/BubbleArrow';
import { placeBubble } from '@/ui/layout/bubblePlacement';
import type { Rect } from '@/lib/rect';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { TextLink } from '@/ui/buttons/TextLink';
import { moveScreenReaderFocusTo } from '@/ui/feedback/screenReaderFocus';
import { Row } from '@/ui/layout/Row';
import { useBottomInset } from '@/ui/layout/useBottomInset';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** What the bubble says and does: the layer's model but for the target's place, which the bubble gets as its cut-out. */
export type TourBubbleContent = Omit<TourLayerModel, 'hole'>;

/** What the bubble says and where its target is. */
export interface TourBubbleProps {
  readonly content: TourBubbleContent;
  /** The cut-out around the target, in the layer's coordinates. */
  readonly cutOut: Readonly<Rect>;
  readonly layerSize: Readonly<Pick<Rect, 'width' | 'height'>>;
}

/** The side of the arrow's square. */
const ARROW_SIZE_PT = 16;

/** Keeps the bubble readable on tablets. */
const MAX_WIDTH_PT = 360;

/** The bubble beside its target, pointing at it; hidden until measured, since its place depends on its height. */
export function TourBubble({ content, cutOut, layerSize }: Readonly<TourBubbleProps>): React.JSX.Element {
  const th = useTheme();
  const statusBarPt = useStatusBarHeight();
  const bottomInsetPt = useBottomInset();
  const [heightPt, setHeightPt] = useState(0);
  const placement = placeBubble(
    { cutOut, layerSize, insetsPt: { top: statusBarPt, bottom: bottomInsetPt }, heightPt },
    { marginPt: th.space.lg, gapPt: th.space.lg, maxWidthPt: MAX_WIDTH_PT, arrowInsetPt: th.radius.card + ARROW_SIZE_PT }
  );
  const isMeasured = heightPt > 0;
  const frameStyle: ViewStyle = {
    position: 'absolute',
    left: placement.leftPt,
    top: placement.topPt,
    width: placement.widthPt,
    // Free while it is measured, so the height placed is the one all its text takes, not the room under the target.
    maxHeight: isMeasured ? placement.maxHeightPt : undefined,
    opacity: isMeasured ? 1 : 0,
  };
  const panelStyle: ViewStyle = {
    flexShrink: 1,
    gap: th.space.md,
    padding: th.space.xl,
    borderRadius: th.radius.card,
    backgroundColor: th.colors.surface,
    boxShadow: th.shadow.raised,
  };
  return (
    <View style={frameStyle} onLayout={(event) => setHeightPt(event.nativeEvent.layout.height)}>
      <BubbleArrow placement={placement} sizePt={ARROW_SIZE_PT} color={th.colors.surface} shadow={th.shadow.raised} />
      <View style={panelStyle}>
        <BubbleContent content={content} isMeasured={isMeasured} />
      </View>
    </View>
  );
}

interface BubbleContentProps extends Pick<TourBubbleProps, 'content'> {
  /** Whether the bubble is laid out and shown: the screen reader is sent to the title only once it is. */
  readonly isMeasured: boolean;
}

function BubbleContent({ content, isMeasured }: Readonly<BubbleContentProps>): React.JSX.Element {
  const title = useRef<HostInstance>(null);
  useEffect(() => {
    if (isMeasured) moveScreenReaderFocusTo(title.current);
  }, [isMeasured]);
  return (
    <>
      {content.counter || content.canQuit ? (
        // The way out sits in the top corner, as a sheet's « Annuler », away from the button a quick thumb is on.
        <Row align="center" justify="space-between" gap="md">
          <Body size="footnote" muted>
            {content.counter ?? ''}
          </Body>
          {content.canQuit ? (
            <TextLink label={content.quitLabel} accessibilityLabel={content.quitA11y} onPress={content.onQuit} size="callout" weight="semi" />
          ) : null}
        </Row>
      ) : null}
      <Title ref={title} size="titleLarge" accessibilityRole="header">
        {content.copy.title}
      </Title>
      <ScrollView style={{ flexShrink: 1 }} persistentScrollbar>
        <Body leading="relaxed">{content.copy.text}</Body>
      </ScrollView>
      {/* The last bubble's buttons carry the player's name: left unbounded at ×2 they take the room of the text that says what each does. */}
      <Button label={content.primary.label} onPress={content.primary.onPress} maxFontSizeMultiplier={BOXED_TEXT_SCALE} />
      {content.secondary ? (
        <Button label={content.secondary.label} onPress={content.secondary.onPress} variant="secondary" maxFontSizeMultiplier={BOXED_TEXT_SCALE} />
      ) : null}
    </>
  );
}
