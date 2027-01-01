import { useState } from 'react';
import { useRouter } from 'expo-router';
import { BookOpen, Scale, ShieldCheck } from 'lucide-react-native';
import { LANGUAGE_NAMES, useI18n } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { HAPTICS, KEEP_SCREEN_ON, KEY_HAPTICS, ROUND_HIGHLIGHTS, SCORE_KEYS } from '@/domain/preferences';
import { usePreference } from '@/hooks/usePreference';
import { useTheme } from '@/theme/ThemeProvider';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import { useGoBack } from '@/features/settings/hooks/useGoBack';
import { useBackupActions } from '@/features/settings/hooks/useBackupActions';
import { useEraseAction } from '@/features/settings/hooks/useEraseAction';
import { useErrorLogActions } from '@/features/settings/hooks/useErrorLogActions';
import { useFeedbackActions } from '@/features/settings/hooks/useFeedbackActions';
import type { TelemetrySwitch } from '@/features/settings/hooks/useTelemetrySwitches';
import { useTelemetrySwitches } from '@/features/settings/hooks/useTelemetrySwitches';

/** What the settings screen shows, and what each of its controls does. */
export interface SettingsOverview {
  readonly themeName: string;
  readonly hapticsOn: boolean;
  readonly setHapticsOn: (on: boolean) => void;
  readonly keepScreenOn: boolean;
  readonly setKeepScreenOn: (on: boolean) => void;
  /** Whether the app's own number pad types the scores, rather than the phone's keyboard. */
  readonly scorePadOn: boolean;
  readonly setScorePadOn: (on: boolean) => void;
  /** Whether what the pad types is felt under the finger. */
  readonly keyHapticsOn: boolean;
  /** Undefined while nothing can be felt: the pad or the vibrations are off. */
  readonly setKeyHapticsOn: ((on: boolean) => void) | undefined;
  readonly highlightsOn: boolean;
  readonly setHighlightsOn: (on: boolean) => void;
  /** The language chosen, by its own name, or that the app follows the phone's. */
  readonly languageName: string;
  readonly dataActions: readonly SettingsAction[];
  /** What the last backup or erase action tells: its result, or why a file cannot be imported. */
  readonly dataNotice: NoticeContent | undefined;
  readonly logActions: readonly SettingsAction[];
  /** What the app may send, a switch for each purpose; none while there is no server to send to. */
  readonly telemetrySwitches: readonly TelemetrySwitch[];
  /** The guided tour again, then rating the app and writing to the team where it can be. */
  readonly helpActions: readonly SettingsAction[];
  /** The support address, when no mail app took the message. */
  readonly helpNotice: NoticeContent | undefined;
  readonly aboutActions: readonly SettingsAction[];
  readonly version: string;
  readonly openThemes: () => void;
  readonly openLanguages: () => void;
  readonly back: () => void;
}

/** Reads the settings and gathers the actions of each section of the settings screen. */
export function useSettingsScreen(): SettingsOverview {
  const th = useTheme();
  const router = useRouter();
  const back = useGoBack();
  const { tr, setting } = useI18n();
  const { device } = useServices();
  const [highlights, setHighlights] = usePreference(ROUND_HIGHLIGHTS);
  const [keepScreenOn, setKeepScreenOn] = usePreference(KEEP_SCREEN_ON);
  const [haptics, setHaptics] = usePreference(HAPTICS);
  const [scoreKeys, setScoreKeys] = usePreference(SCORE_KEYS);
  const [keyHaptics, setKeyHaptics] = usePreference(KEY_HAPTICS);
  const [dataNotice, setDataNotice] = useState<NoticeContent | undefined>();
  const [helpNotice, setHelpNotice] = useState<NoticeContent | undefined>();
  const backupActions = useBackupActions(setDataNotice);
  const eraseAction = useEraseAction(setDataNotice);
  const dataActions = [...backupActions, eraseAction];
  const helpActions = useFeedbackActions(setHelpNotice);
  return {
    themeName: tr.themes.names[th.id],
    hapticsOn: haptics === 'on',
    setHapticsOn: (on) => setHaptics(on ? 'on' : 'off'),
    keepScreenOn: keepScreenOn === 'on',
    setKeepScreenOn: (on) => setKeepScreenOn(on ? 'on' : 'off'),
    scorePadOn: scoreKeys === 'app',
    setScorePadOn: (on) => setScoreKeys(on ? 'app' : 'phone'),
    keyHapticsOn: keyHaptics === 'on',
    setKeyHapticsOn: scoreKeys === 'app' && haptics === 'on' ? (on) => setKeyHaptics(on ? 'on' : 'off') : undefined,
    highlightsOn: highlights === 'on',
    setHighlightsOn: (on) => setHighlights(on ? 'on' : 'off'),
    languageName: setting === 'system' ? tr.settings.languageSystem : LANGUAGE_NAMES[setting],
    dataActions,
    dataNotice,
    logActions: useErrorLogActions(),
    telemetrySwitches: useTelemetrySwitches(),
    helpActions,
    helpNotice,
    aboutActions: useAboutActions(),
    version: device.version,
    openThemes: () => router.push('/themes'),
    openLanguages: () => router.push('/language'),
    back,
  };
}

/** How the app works, what it does with the data, and what it is built with. */
function useAboutActions(): readonly SettingsAction[] {
  const { tr } = useI18n();
  const router = useRouter();
  return [
    {
      key: 'howItWorks',
      icon: BookOpen,
      title: tr.howItWorks.title,
      sub: tr.howItWorks.rowSub,
      opensPage: true,
      onPress: () => router.push('/how-it-works'),
    },
    { key: 'privacy', icon: ShieldCheck, title: tr.privacy.row, sub: tr.privacy.rowSub, opensPage: true, onPress: () => router.push('/privacy') },
    { key: 'licences', icon: Scale, title: tr.licences.title, sub: tr.licences.rowSub, opensPage: true, onPress: () => router.push('/licences') },
  ];
}
