import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { heardAnnouncements } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('NoticeBanner', () => {
  it.each(['success', 'info'] as const)('tells a %s as a polite text, said as it appears', async (kind) => {
    const said = heardAnnouncements();
    await renderApp(<NoticeBanner kind={kind} message="Sauvegarde importée" />);

    const notice = screen.getByLabelText('Sauvegarde importée');
    expect(notice).toHaveProp('accessibilityRole', 'text');
    expect(notice).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(said).toEqual(['Sauvegarde importée']);
  });

  it('tells a warning as an alert, on the warning colours', async () => {
    await renderApp(<NoticeBanner kind="warning" message="Cette sauvegarde est abîmée." />);

    const notice = screen.getByRole('alert', { name: 'Cette sauvegarde est abîmée.' });
    expect(notice.parent).toHaveStyle({ backgroundColor: classic.colors.warningBg });
  });

  it('sets its title apart, and says the title then the message as one text', async () => {
    await renderApp(<NoticeBanner kind="info" title="Aucune app mail" message="Écrivez-nous à team@scorify.test." />);

    const notice = screen.getByLabelText('Aucune app mail. Écrivez-nous à team@scorify.test.');
    expect(within(notice).getByText('Aucune app mail')).toHaveStyle({ fontFamily: classic.fonts.bodyBold });
    expect(within(notice).getByText(/Écrivez-nous/)).toBeOnTheScreen();
  });

  it('offers its action as a button, which runs it', async () => {
    const pressed: string[] = [];
    await renderApp(<NoticeBanner kind="warning" message="Données écartées" action={{ label: 'OK', onPress: () => pressed.push('ok') }} />);

    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    expect(pressed).toEqual(['ok']);
  });
});
