import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, waitFor } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { useFeedbackActions } from '@/features/settings/hooks/useFeedbackActions';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import { openDialogs } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

const keysOf = (actions: readonly { key: string }[]): string[] => actions.map((a) => a.key);

const nothingTold = (): void => undefined;

/** The action with this key, which a test presses. */
const actionOf = (actions: readonly SettingsAction[], key: string): SettingsAction =>
  required(
    actions.find((a) => a.key === key),
    `the ${key} action`
  );

beforeEach(() => {
  resetApp();
});

describe('useFeedbackActions', () => {
  it('offers nothing while there is no address to write to', async () => {
    const { result } = await renderHook(() => useFeedbackActions(nothingTold), { wrapper: TestProviders });

    expect(result.current).toEqual([]);
  });

  it('offers to mail an idea or a bug when there is a support address', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';

    const { result } = await renderHook(() => useFeedbackActions(nothingTold), { wrapper: TestProviders });

    expect(keysOf(result.current)).toEqual(['idea', 'bug']);
  });

  it('mails an idea under its own subject, without the diagnostics of a bug', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    const { result } = await renderHook(() => useFeedbackActions(nothingTold), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'idea').onPress());

    await waitFor(() => expect(testApp().feedback.mails).toHaveLength(1));
    const [mail] = testApp().feedback.mails;
    expect(mail).toContain(`subject=${fr.feedback.ideaSubject}`);
    expect(mail).toContain(fr.feedback.ideaBody);
    expect(mail).not.toContain('Theme:');
  });

  it('gives the address in the screen when no mail app can take the message', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    testApp().feedback.openMail = async () => 'noMailApp';
    const told: (NoticeContent | undefined)[] = [];
    const { result } = await renderHook(() => useFeedbackActions((notice) => told.push(notice)), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'bug').onPress());

    await waitFor(() =>
      expect(told.at(-1)).toEqual({ kind: 'info', title: fr.feedback.noMailTitle, message: fr.feedback.noMailBody('team@scorify.test') })
    );
    expect(openDialogs(screen)).toEqual([]);
  });

  it('takes the previous notice down as a message starts', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    const told: (NoticeContent | undefined)[] = [];
    const { result } = await renderHook(() => useFeedbackActions((notice) => told.push(notice)), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'idea').onPress());

    expect(told).toEqual([undefined]);
  });
});
