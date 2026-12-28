import { describe, expect, it } from '@jest/globals';
import type { Rect } from '@/lib/rect';
import { measurableAt } from '@/test/measuredViews';
import { createTourTargets } from '@/ui/tour/createTourTargets';

const RECT: Rect = { x: 10, y: 20, width: 100, height: 50 };

describe('tour targets', () => {
  it('measure a registered view where it sits in the window', async () => {
    const targets = createTourTargets();
    targets.register('home.quick', measurableAt(RECT), undefined);

    expect(await targets.measure('home.quick')).toEqual(RECT);
  });

  it('measure a view scrolled into sight where it ends up', async () => {
    const targets = createTourTargets();
    const scrolled: Rect = { ...RECT, y: 5 };
    targets.register('home.running', measurableAt(RECT), async () => scrolled);

    expect(await targets.measure('home.running')).toEqual(scrolled);
  });

  it('have nothing to measure for a view that is not registered, or withdrawn', async () => {
    const targets = createTourTargets();
    const withdraw = targets.register('home.quick', measurableAt(RECT), undefined);

    withdraw();

    expect(await targets.measure('home.quick')).toBeUndefined();
    expect(await targets.measure('tab.games')).toBeUndefined();
  });

  it('have nothing to measure for a view with no size yet', async () => {
    const targets = createTourTargets();
    targets.register('home.quick', measurableAt({ x: 0, y: 0, width: 0, height: 0 }), undefined);

    expect(await targets.measure('home.quick')).toBeUndefined();
  });

  it('keep a view that took the place of another when the first one is withdrawn late', async () => {
    const targets = createTourTargets();
    const withdrawFirst = targets.register('home.quick', measurableAt({ ...RECT, y: 1 }), undefined);
    targets.register('home.quick', measurableAt(RECT), undefined);

    withdrawFirst();

    expect(await targets.measure('home.quick')).toEqual(RECT);
  });

  it('tell the listeners of a layout and of a registration, until they unsubscribe', () => {
    const targets = createTourTargets();
    const heard: string[] = [];
    const unsubscribe = targets.subscribe((id) => heard.push(id));

    targets.laidOut('home.settings');
    targets.register('tab.games', measurableAt(RECT), undefined);
    unsubscribe();
    targets.laidOut('tab.history');

    expect(heard).toEqual(['home.settings', 'tab.games']);
  });
});
