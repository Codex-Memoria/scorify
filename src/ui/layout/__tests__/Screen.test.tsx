import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import type { ScrollViewInstance } from 'react-native';
import { Pressable, Text } from 'react-native';
import type { Rect } from '@/lib/rect';
import type { HostElement } from '@/test/hostElements';
import { measuredScroller } from '@/test/measuredScroller';
import { measurableAt } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { withInsets } from '@/test/withInsets';
import { classic } from '@/theme/themes';
import { Screen } from '@/ui/layout/Screen';
import { useScrollIntoView } from '@/ui/layout/ScrollIntoViewProvider';

/** What a view of a page's content, such as a tour target, can do: say whether its page offers to scroll it into sight, and ask for it. */
function ScrollProbe({ at, onShown }: Readonly<{ readonly at: Rect; readonly onShown: (rect: Rect) => void }>): React.JSX.Element {
  const scrollIntoView = useScrollIntoView();
  return (
    <>
      <Text>{scrollIntoView ? 'Défilement' : 'Sans défilement'}</Text>
      <Pressable accessibilityRole="button" onPress={() => void scrollIntoView?.(measurableAt(at)).then(onShown)}>
        <Text>Montrer</Text>
      </Pressable>
    </>
  );
}

/** The view that holds `text` directly: the screen's content container or its frame. */
const holderOf = (text: string): HostElement | null => screen.getByText(text).parent;

describe('Screen', () => {
  it('frames its content between the header and the footer, on the background of its tone', async () => {
    await renderApp(
      <Screen tone="stage" header={<Text>En-tête</Text>} footer={<Text>Actions</Text>}>
        <Text>Contenu</Text>
      </Screen>
    );

    const frame = holderOf('En-tête');
    expect(frame?.children).toEqual([screen.getByText('En-tête'), holderOf('Contenu'), screen.getByText('Actions')]);
    expect(frame).toHaveStyle({ backgroundColor: classic.colors.stage.bg });
  });

  // An iOS sheet stretches a scroll view it finds among its own native children over its header; Jest cannot reproduce that layout.
  it.each([false, true])('keeps its parts inside its own native view, keyboard avoidance %s', async (avoidKeyboard) => {
    await renderApp(
      <Screen avoidKeyboard={avoidKeyboard} header={<Text>En-tête</Text>}>
        <Text>Contenu</Text>
      </Screen>
    );

    expect(holderOf('En-tête')).toHaveProp('collapsable', false);
  });

  it('adds the status bar to a uniform padding', async () => {
    await renderApp(
      <Screen insetTop padding="lg">
        <Text>Contenu</Text>
      </Screen>
    );

    expect(holderOf('Contenu')).toHaveStyle({ padding: 16, paddingTop: 36 });
  });

  it.each([
    { page: 'a page without a footer', footer: undefined, y: 114 },
    { page: 'a page whose footer clears the navigation bar itself', footer: <Text>Pied</Text>, y: 80 },
  ])('stops a view brought into sight above the navigation bar in $page', async ({ footer, y }) => {
    const scrollRef = React.createRef<ScrollViewInstance>();
    const Phone = withInsets({ bottom: 34 });
    await renderApp(
      <Phone>
        <Screen scroll scrollRef={scrollRef} footer={footer}>
          <ScrollProbe at={{ x: 20, y: 380, width: 100, height: 140 }} onShown={() => undefined} />
        </Screen>
      </Phone>
    );
    const scroller = measuredScroller(scrollRef, { viewport: [0, 100, 360, 400], block: [0, 380, 360, 140] });

    await userEvent.press(screen.getByRole('button', { name: 'Montrer' }));

    await waitFor(() => expect(scroller.scrollTo).toHaveBeenCalledWith({ y, animated: false }));
  });
});
