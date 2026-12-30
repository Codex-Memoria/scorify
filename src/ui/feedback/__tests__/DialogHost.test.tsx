import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import type { TestInstance } from 'test-renderer';
import { modalOf } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { layOutSheet, swipeSheetDown } from '@/test/sheetSwipe';
import { classic } from '@/theme/themes';
import { required } from '@/test/required';
import type { DialogAction, DialogQueue } from '@/ui/feedback/dialogQueue';
import { useDialogQueue } from '@/ui/feedback/DialogProvider';
import { MIN_MESSAGE_LINES } from '@/ui/feedback/messageLayout';
import { lineHeightOf, pointsOf } from '@/ui/typography/textSize';

// The shared icon stand-in draws nothing; this one draws a check that can be found.
jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').tickIcons);

const ACTIONS: DialogAction[] = [
  { key: 'cancel', text: 'Annuler', style: 'cancel' },
  { key: 'delete', text: 'Supprimer', style: 'destructive' },
];

/** The scrolling view holding `element`, if any. */
function scrollViewOf(element: TestInstance): TestInstance | null {
  for (let node = element.parent; node; node = node.parent) {
    if (node.type === 'RCTScrollView') return node;
  }
  return null;
}

/** Whether a scrolling view sits anywhere under `node`. */
function holdsScrollView(node: TestInstance): boolean {
  return node.type === 'RCTScrollView' || node.children.some((child) => typeof child !== 'string' && holdsScrollView(child));
}

/** The card of the dialog showing `title`: the view screen readers are kept inside. */
const cardOf = (title: string): TestInstance => modalOf(screen.getByText(title));

let queue: DialogQueue | undefined;
const keepQueue = (q: DialogQueue) => {
  queue = q;
};

/** Hands the test the dialog queue of the app it is rendered in. */
function QueueProbe({ onQueue }: { readonly onQueue: (queue: DialogQueue) => void }): null {
  const shown = useDialogQueue();
  useEffect(() => onQueue(shown), [onQueue, shown]);
  return null;
}

/** Queues a dialog over the rendered app; `answer` settles with the key it closes with. */
async function open(
  title: string,
  actions: readonly DialogAction[] = ACTIONS,
  message = 'Cette partie sera perdue.'
): Promise<{ answer: Promise<string | null> }> {
  let answer: Promise<string | null> = Promise.resolve(null);
  await act(async () => {
    answer = required(queue, 'dialog queue').open(title, message, actions);
  });
  return { answer };
}

// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  focus.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('DialogHost', () => {
  it('draws no message area for a dialog that has none, the title and the buttons alone', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Terminer la partie ?', ACTIONS, '');

    expect(screen.getByText('Terminer la partie ?')).toBeOnTheScreen();
    expect(holdsScrollView(modalOf(screen.getByText('Terminer la partie ?')))).toBe(false);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await expect(answer).resolves.toBe('cancel');
  });

  it('keeps the first lines of its message in view at the largest text, whatever the title and the buttons take', async () => {
    atLargestText();
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    const message = required(scrollViewOf(screen.getByText('Cette partie sera perdue.')), 'message scroll view');
    const lineHeight = lineHeightOf(pointsOf(classic, 'callout'), 'relaxed');

    await fireEvent(message, 'contentSizeChange', 300, 600);

    expect(message).toHaveStyle({ minHeight: MIN_MESSAGE_LINES * lineHeight * 2 });
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('resolves with nothing when a sheet that has no cancel is swiped down, as the backdrop and Back do', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open(
      'Vue',
      [
        { key: 'table', text: 'Tableau' },
        { key: 'chart', text: 'Graphique' },
      ],
      ''
    );
    await layOutSheet(cardOf('Vue'));

    await swipeSheetDown(150);

    await expect(answer).resolves.toBeNull();
  });
});
