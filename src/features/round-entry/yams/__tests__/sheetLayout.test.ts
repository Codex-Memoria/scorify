import { describe, expect, it } from '@jest/globals';
import { sheetLayoutOf } from '@/features/round-entry/yams/utils/sheetLayout';

const five = { players: 5, gapPt: 4, textScale: 'regular' } as const;

describe('yams sheet layout', () => {
  it('shares the width between up to four players', () => {
    expect(sheetLayoutOf({ ...five, players: 4, widthPt: 328 })).toMatchObject({ isScrolled: false, label: { width: 112 }, cell: { flex: 1 } });
  });

  it.each([
    { widthPt: 328, whole: 2 },
    { widthPt: 398, whole: 3 },
  ])('shows $whole columns and half of the next one on a $widthPt pt sheet', ({ widthPt, whole }) => {
    const { isScrolled, cell } = sheetLayoutOf({ ...five, widthPt });
    const width = cell.width as number;
    const firstColumnAt = 130 + five.gapPt;

    expect(isScrolled).toBe(true);
    expect(firstColumnAt + whole * (width + five.gapPt) + width / 2).toBeCloseTo(widthPt);
  });

  it.each([
    { players: 3, isScrolled: false },
    { players: 4, isScrolled: true },
  ])('keeps the box names wide at large text with $players players', ({ players, isScrolled }) => {
    const layout = sheetLayoutOf({ ...five, players, widthPt: 328, textScale: 'large' });

    expect(layout).toMatchObject({ isScrolled, label: { width: 130 } });
  });

  it('stops scrolling once every column fits', () => {
    expect(sheetLayoutOf({ ...five, widthPt: 700 }).isScrolled).toBe(false);
  });

  it('gives a column its smallest width until the sheet is measured', () => {
    expect(sheetLayoutOf({ ...five, widthPt: 0 })).toMatchObject({ isScrolled: true, cell: { width: 60 } });
  });
});
