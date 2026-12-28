import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { RoundHighlightBanner } from '@/features/play/components/RoundHighlightBanner';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';

const HIGHLIGHT = { id: 'takesLead', text: 'Ben prend la tête' } as const;

describe('round highlight banner', () => {
  it('tells screen readers a tap closes it', async () => {
    await renderApp(<RoundHighlightBanner highlight={HIGHLIGHT} onClose={() => {}} />);

    expect(screen.getByRole('alert', { name: HIGHLIGHT.text })).toHaveProp('accessibilityHint', fr.common.tapToClose);
  });

  it('closes on a tap', async () => {
    const onClose = jest.fn<() => void>();
    await renderApp(<RoundHighlightBanner highlight={HIGHLIGHT} onClose={onClose} />);

    await userEvent.press(screen.getByRole('alert', { name: HIGHLIGHT.text }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
