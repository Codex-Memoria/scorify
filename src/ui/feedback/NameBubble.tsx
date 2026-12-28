import React, { useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Modal, useWindowDimensions, View } from 'react-native';
import type { Rect } from '@/lib/rect';
import { relativeRect } from '@/lib/rect';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { BubbleArrow } from '@/ui/layout/BubbleArrow';
import type { BubblePlacement } from '@/ui/layout/bubblePlacement';
import { placeBubble } from '@/ui/layout/bubblePlacement';
import { useBottomInset } from '@/ui/layout/useBottomInset';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';
import { windowRectOf } from '@/ui/layout/windowRectOf';
import { Body } from '@/ui/typography/Body';

/** A name, where in the window what it names sits, and what closing does. */
export interface NameBubbleProps {
  readonly name: string;
  readonly anchor: Readonly<Rect>;
  readonly onClose: () => void;
}

/** The layer to measure the bubble against, and where it goes once known. */
interface BubbleLayout {
  readonly layer: React.RefObject<React.ComponentRef<typeof View> | null>;
  readonly onLayerLayout: () => void;
  readonly onBubbleLayout: (event: LayoutChangeEvent) => void;
  readonly placement: BubblePlacement | undefined;
}

/** The side of the arrow's square. */
const ARROW_PT = 12;

/**
 * A name beside what it names, on a layer of its own: a touch anywhere or Back closes it, and reaches nothing below.
 * It stays until then, and is as wide as the name, up to the window.
 */
export function NameBubble({ name, anchor, onClose }: Readonly<NameBubbleProps>): React.JSX.Element {
  const th = useTheme();
  const window = useWindowDimensions();
  const { layer, onLayerLayout, onBubbleLayout, placement } = useBubblePlacement(anchor);
  const { bg, fg } = th.colors.selected;

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable ref={layer} onLayout={onLayerLayout} onPress={onClose} accessible={false} focusable={false} style={{ flex: 1 }}>
        <View
          onLayout={onBubbleLayout}
          onAccessibilityEscape={onClose}
          style={{
            position: 'absolute',
            left: placement?.leftPt ?? 0,
            top: placement?.topPt ?? 0,
            width: placement?.widthPt,
            maxWidth: window.width - 2 * th.space.md,
            // Hidden while measured: its place depends on its size.
            opacity: placement ? 1 : 0,
            padding: th.space.md,
            borderRadius: th.radius.control,
            backgroundColor: bg,
          }}
        >
          {placement ? <BubbleArrow placement={placement} sizePt={ARROW_PT} color={bg} /> : null}
          <Body weight="bold" color={fg} style={{ textAlign: 'center' }}>
            {name}
          </Body>
        </View>
      </Pressable>
    </Modal>
  );
}

/** Where the bubble goes by `anchor`, none until it and the layer it is drawn on are measured. */
function useBubblePlacement(anchor: Readonly<Rect>): BubbleLayout {
  const th = useTheme();
  const statusBarPt = useStatusBarHeight();
  const bottomInsetPt = useBottomInset();
  const layer = useRef<React.ComponentRef<typeof View>>(null);
  // The layer is a window of its own, whose origin may differ from the one the anchor was measured in.
  const [frame, setFrame] = useState<Rect>();
  const [size, setSize] = useState<Pick<Rect, 'width' | 'height'>>();
  const measureLayer = async (): Promise<void> => {
    if (layer.current) setFrame(await windowRectOf(layer.current));
  };
  const placement =
    frame && size
      ? placeBubble(
          {
            cutOut: relativeRect(anchor, frame),
            layerSize: frame,
            insetsPt: { top: statusBarPt, bottom: bottomInsetPt },
            heightPt: size.height,
          },
          { marginPt: th.space.md, gapPt: ARROW_PT, maxWidthPt: Math.ceil(size.width), arrowInsetPt: th.radius.control + ARROW_PT / 2 }
        )
      : undefined;

  return { layer, onLayerLayout: () => void measureLayer(), onBubbleLayout: (event) => setSize(event.nativeEvent.layout), placement };
}
