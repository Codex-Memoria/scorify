import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('NoticeBanner', () => {
  it('tells a warning as an alert, on the warning colours', async () => {
    await renderApp(<NoticeBanner kind="warning" message="Cette sauvegarde est abîmée." />);

    const notice = screen.getByRole('alert', { name: 'Cette sauvegarde est abîmée.' });
    expect(notice.parent).toHaveStyle({ backgroundColor: classic.colors.warningBg });
  });

  it('offers its action as a button, which runs it', async () => {
    const pressed: string[] = [];
    await renderApp(<NoticeBanner kind="warning" message="Données écartées" action={{ label: 'OK', onPress: () => pressed.push('ok') }} />);

    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    expect(pressed).toEqual(['ok']);
  });
});
