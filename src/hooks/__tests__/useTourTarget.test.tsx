import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import type { TourTargetId } from '@/domain/tour/tourSteps';
import { useTourTarget } from '@/hooks/useTourTarget';
import { measureViewsAt } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';
import { useTourTargets } from '@/ui/tour/TourTargetsProvider';
import type { TourTargets } from '@/ui/tour/createTourTargets';

/** A view that makes itself a tour target, and hands the registry it registered with to the test. */
function Target({ id, onTargets }: Readonly<{ id: TourTargetId | undefined; onTargets: (targets: TourTargets) => void }>): React.JSX.Element {
  onTargets(useTourTargets());
  return <View {...useTourTarget(id)} testID="target" />;
}

beforeEach(() => {
  resetApp();
  measureViewsAt({ x: 10, y: 20, width: 100, height: 50 });
});

describe('useTourTarget', () => {
  it('makes its view the place of the target, where the window measures it', async () => {
    let targets: TourTargets | undefined;
    await renderApp(<Target id="home.quick" onTargets={(registry) => (targets = registry)} />);

    expect(await targets?.measure('home.quick')).toEqual({ x: 10, y: 20, width: 100, height: 50 });
  });

  it('tells the tour when its view is laid out again', async () => {
    let targets: TourTargets | undefined;
    await renderApp(<Target id="home.quick" onTargets={(registry) => (targets = registry)} />);
    const laidOut: string[] = [];
    targets?.subscribe((id) => laidOut.push(id));

    await fireEvent(screen.getByTestId('target'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 10, height: 10 } } });

    expect(laidOut).toEqual(['home.quick']);
  });

  it('is a plain view with no target', async () => {
    let targets: TourTargets | undefined;
    await renderApp(<Target id={undefined} onTargets={(registry) => (targets = registry)} />);

    expect(await targets?.measure('home.quick')).toBeUndefined();
  });

  it('withdraws its view when it goes away', async () => {
    let targets: TourTargets | undefined;
    const view = await renderApp(<Target id="home.quick" onTargets={(registry) => (targets = registry)} />);

    await view.unmount();

    expect(await targets?.measure('home.quick')).toBeUndefined();
  });
});
