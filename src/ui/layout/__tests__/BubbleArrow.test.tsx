import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { BubbleArrow } from '@/ui/layout/BubbleArrow';
import type { BubblePlacement } from '@/ui/layout/bubblePlacement';

const BELOW: BubblePlacement = { side: 'below', leftPt: 16, topPt: 200, widthPt: 300, maxHeightPt: 400, arrowLeftPt: 50 };

const arrow = () => screen.getByTestId('bubble-arrow', { includeHiddenElements: true });

describe('BubbleArrow', () => {
  it('sits astride the top edge of a bubble below its target, centred on the target', async () => {
    await render(<BubbleArrow placement={BELOW} sizePt={12} color="#112233" />);

    expect(arrow()).toHaveStyle({ top: -6, left: 44, backgroundColor: '#112233' });
  });

  it('sits astride the bottom edge of a bubble above its target', async () => {
    await render(<BubbleArrow placement={{ ...BELOW, side: 'above' }} sizePt={12} color="#112233" />);

    expect(arrow()).toHaveStyle({ bottom: -6, top: undefined });
  });

  it('takes no touch and is not read by a screen reader', async () => {
    await render(<BubbleArrow placement={BELOW} sizePt={12} color="#112233" />);

    expect(arrow().props).toMatchObject({ pointerEvents: 'none', 'aria-hidden': true });
  });
});
