import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { AccessibilityInfo, Keyboard } from 'react-native';
import type { TestInstance } from 'test-renderer';
import { isGroupedByAncestor, modalHostOf, modalOf, openDialogs, requestCloseOf, showOf } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { isUnderSheetSwipe, layOutSheet, swipeSheetDown } from '@/test/sheetSwipe';
import { TICK_ICON_ID } from '@/test/lucide.mock';
import { classic } from '@/theme/themes';
import { required } from '@/test/required';
import type { DialogAction, DialogQueue } from '@/ui/feedback/dialogQueue';
import { useDialogQueue } from '@/ui/feedback/DialogProvider';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';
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

const isInsideScrollView = (element: TestInstance): boolean => scrollViewOf(element) !== null;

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

const OK_ONLY: readonly DialogAction[] = [{ key: 'ok', text: 'OK' }];

// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  focus.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('DialogHost', () => {
  it('resolves with the key of the pressed action', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));

    await expect(answer).resolves.toBe('delete');
  });

  it('lets screen readers reach each of its buttons', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(screen.getAllByRole('button').map(isGroupedByAncestor)).toEqual([false, false]);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('resolves with the cancel key when the backdrop is tapped', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    // The backdrop is what holds the card.
    await userEvent.press(cardOf('Supprimer la partie ?').parent ?? screen.getByText('Supprimer la partie ?'));

    await expect(answer).resolves.toBe('cancel');
  });

  it('resolves with the cancel key on the screen reader’s escape gesture', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    await fireEvent(modalOf(screen.getByText('Supprimer la partie ?')), 'accessibilityEscape');

    await expect(answer).resolves.toBe('cancel');
  });

  it('shows the next queued dialog once the first one closes', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    await open('Première');
    await open('Seconde');

    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));

    expect([screen.queryByText('Première'), screen.queryByText('Seconde')]).toEqual([null, expect.anything()]);
  });

  it('resolves with the cancel key on the Android Back button', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    await act(async () => requestCloseOf(screen.getByText('Supprimer la partie ?'))());

    await expect(answer).resolves.toBe('cancel');
  });

  it('resolves with nothing when the Back button closes a dialog that has no cancel', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Sauvegarde', OK_ONLY, 'Terminée.');

    await act(async () => requestCloseOf(screen.getByText('Sauvegarde'))());

    await expect(answer).resolves.toBeNull();
  });

  it('scrolls only the message: the title and the buttons stay outside the scrolling view', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(isInsideScrollView(screen.getByText('Cette partie sera perdue.'))).toBe(true);
    expect([screen.getByText('Supprimer la partie ?'), screen.getByText('Supprimer'), screen.getByText('Annuler')].map(isInsideScrollView)).toEqual([
      false,
      false,
      false,
    ]);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('stacks the actions with the cancel last, whatever order the dialog was queued in', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(screen.getAllByRole('button').map((button) => within(button).getByText(/\S/).props.children)).toEqual(['Supprimer', 'Annuler']);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('draws what destroys in the danger colour and the cancel as the secondary button', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(openDialogs(screen)).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Supprimer' })).toHaveStyle({ backgroundColor: classic.colors.danger });
    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveStyle({ backgroundColor: classic.button.secondary.bg });
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('closes the keyboard once for each dialog it opens, and not before there is one', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => undefined);
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    expect(dismiss).not.toHaveBeenCalled();
    await open('Première');
    await open('Seconde');
    expect(dismiss).toHaveBeenCalledTimes(1);

    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));

    expect(dismiss).toHaveBeenCalledTimes(2);
    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));
  });

  it('caps the sheet at 90 % of the window and lets only the message shrink, so the buttons stay in view', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(cardOf('Supprimer la partie ?')).toHaveStyle({ maxHeight: '90%' });
    expect(scrollViewOf(screen.getByText('Cette partie sera perdue.'))).toHaveStyle({ flexShrink: 1 });
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('fades in without sliding: a sheet that moves under a double tap would make the order of its buttons unsafe', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(modalHostOf(screen.getByText('Supprimer la partie ?')).props.animationType).toBe('fade');
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('draws no message area for a dialog that has none, the title and the buttons alone', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Terminer la partie ?', ACTIONS, '');

    expect(screen.getByText('Terminer la partie ?')).toBeOnTheScreen();
    expect(holdsScrollView(modalOf(screen.getByText('Terminer la partie ?')))).toBe(false);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await expect(answer).resolves.toBe('cancel');
  });

  it('marks the selected action of a choice with a tick and the selected state, and no other', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open(
      'Vue',
      [
        { key: 'cancel', text: 'Annuler', style: 'cancel' },
        { key: 'table', text: 'Tableau', selected: true },
        { key: 'chart', text: 'Graphique', selected: false },
      ],
      ''
    );

    const table = screen.getByRole('button', { name: 'Tableau' });
    expect(table).toBeSelected();
    expect(within(table).getByTestId(TICK_ICON_ID)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Graphique' })).not.toBeSelected();
    expect(screen.getAllByTestId(TICK_ICON_ID)).toHaveLength(1);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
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

  it('leaves no blank space under a message shorter than that', async () => {
    atLargestText();
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    const message = required(scrollViewOf(screen.getByText('Cette partie sera perdue.')), 'message scroll view');

    await fireEvent(message, 'contentSizeChange', 300, 40);

    expect(message).toHaveStyle({ minHeight: 40 });
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('asks the screen reader to land on the title once the dialog is shown, not before', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    expect(focus).not.toHaveBeenCalled();

    await act(async () => showOf(screen.getByText('Supprimer la partie ?'))());

    expect(focus).toHaveBeenCalledTimes(1);
    const [target, event] = focus.mock.calls[0] ?? [];
    expect(event).toBe('focus');
    // The Jest preset's stand-in for the title's text.
    expect(target).toHaveProperty('props.children', 'Supprimer la partie ?');
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('asks again for each queued dialog, on a window of its own', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    await open('Première');
    await open('Seconde');
    const firstWindow = modalHostOf(screen.getByText('Première'));
    await act(async () => showOf(screen.getByText('Première'))());

    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));
    const secondWindow = modalHostOf(screen.getByText('Seconde'));
    await act(async () => showOf(screen.getByText('Seconde'))());

    // A window that stayed mounted would not show again, so the second dialog gets a new one.
    expect(secondWindow).not.toBe(firstWindow);
    expect(focus).toHaveBeenCalledTimes(2);
    await userEvent.press(screen.getByRole('button', { name: 'Supprimer' }));
  });

  it('shows the handle on a sheet and none on a card in the middle of the screen', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;

    const { answer: alert } = await open('Sauvegarde', OK_ONLY, 'Terminée.');

    expect(screen.queryByTestId(SHEET_GRABBER_TEST_ID)).not.toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));
    await alert;
  });

  it('keeps the handle out of what a screen reader reads', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(isGroupedByAncestor(screen.getByTestId(SHEET_GRABBER_TEST_ID))).toBe(false);
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).not.toHaveProp('accessible', true);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('takes the swipe on the handle and the title only, so the message keeps its vertical scroll', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(
      [screen.getByTestId(SHEET_GRABBER_TEST_ID), screen.getByText('Supprimer la partie ?'), screen.getByText('Cette partie sera perdue.')].map(
        isUnderSheetSwipe
      )
    ).toEqual([true, true, false]);
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('resolves with the cancel key when the sheet is swiped down', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    await layOutSheet(cardOf('Supprimer la partie ?'));

    await swipeSheetDown(150);

    await expect(answer).resolves.toBe('cancel');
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

  it('keeps a sheet open when it is only nudged', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');
    await layOutSheet(cardOf('Supprimer la partie ?'));

    await swipeSheetDown(30, 100);

    expect(screen.getByText('Supprimer la partie ?')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });

  it('does not let a swipe answer a card with a single « OK »: its button is the only answer', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Sauvegarde', OK_ONLY, 'Terminée.');
    await layOutSheet(cardOf('Sauvegarde'));

    await swipeSheetDown(300, 2000);

    expect(screen.getByText('Sauvegarde')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));
    await expect(answer).resolves.toBe('ok');
  });

  it('is an alert whose title is a header', async () => {
    await renderApp(<QueueProbe onQueue={keepQueue} />);
    const { answer } = await open('Supprimer la partie ?');

    expect(cardOf('Supprimer la partie ?').props.accessibilityRole).toBe('alert');
    expect(screen.getByRole('header', { name: 'Supprimer la partie ?' })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await answer;
  });
});
