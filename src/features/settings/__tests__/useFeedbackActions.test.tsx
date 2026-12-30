import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFeedbackActions } from '@/features/settings/hooks/useFeedbackActions';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

const REVIEW_PAGE = 'https://store.test/scorify';

const nothingTold = (): void => undefined;

/** The action with this key, which a test presses. */
const actionOf = (actions: readonly SettingsAction[], key: string): SettingsAction =>
  required(
    actions.find((a) => a.key === key),
    `the ${key} action`
  );

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useFeedbackActions', () => {
  it('opens the store page, not the review window, when the user rates the app', async () => {
    testApp().feedbackSetup.reviewPage = REVIEW_PAGE;
    const { result } = await renderHook(() => useFeedbackActions(nothingTold), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'rate').onPress());

    await waitFor(() => expect(testApp().links.opened).toEqual([REVIEW_PAGE]));
    expect(testApp().feedback.reviews.requested).toBe(0);
  });

  it('opens the page of the app for a message once there is a server to take it', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    testApp().telemetrySetup.url = 'https://telemetry.test';
    const { result } = await renderHook(() => useFeedbackActions(nothingTold), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'missingGame').onPress());

    expect(router.push).toHaveBeenCalledWith({ pathname: '/message', params: { kind: 'missingGame' } });
    expect(testApp().feedback.mails).toEqual([]);
  });

  it('takes the previous notice down as a message starts', async () => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    const told: (NoticeContent | undefined)[] = [];
    const { result } = await renderHook(() => useFeedbackActions((notice) => told.push(notice)), { wrapper: TestProviders });

    await act(async () => actionOf(result.current, 'idea').onPress());

    expect(told).toEqual([undefined]);
  });
});
