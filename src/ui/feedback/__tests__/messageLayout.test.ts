import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { MIN_MESSAGE_LINES, messageMinHeightPt } from '@/ui/feedback/messageLayout';
import { lineHeightOf, pointsOf } from '@/ui/typography/textSize';

const LINE_PT = lineHeightOf(pointsOf(classic, 'callout'), 'relaxed');

describe('messageMinHeightPt', () => {
  it('keeps a long message at the height of its first lines, drawn at the phone’s text size', () => {
    expect(messageMinHeightPt(classic, { fontScale: 1, contentHeightPt: 1000 })).toBe(MIN_MESSAGE_LINES * LINE_PT);
    expect(messageMinHeightPt(classic, { fontScale: 2, contentHeightPt: 1000 })).toBe(MIN_MESSAGE_LINES * LINE_PT * 2);
  });

  it('never asks for more than the message holds, so a short one leaves no blank space', () => {
    expect(messageMinHeightPt(classic, { fontScale: 2, contentHeightPt: LINE_PT })).toBe(LINE_PT);
  });

  it('asks for nothing until the message has been measured', () => {
    expect(messageMinHeightPt(classic, { fontScale: 2, contentHeightPt: 0 })).toBe(0);
  });
});
