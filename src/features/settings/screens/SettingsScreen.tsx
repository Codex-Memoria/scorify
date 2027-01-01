import React from 'react';
import { useT } from '@/i18n';
import { NoticeInSight } from '@/ui/feedback/NoticeInSight';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { AboutCard } from '@/features/settings/components/AboutCard';
import { ActionRows } from '@/features/settings/components/ActionRows';
import { LinkCard } from '@/features/settings/components/LinkCard';
import { PageHero } from '@/features/settings/components/PageHero';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { ToggleCard } from '@/features/settings/components/ToggleCard';
import type { SettingsOverview } from '@/features/settings/hooks/useSettingsScreen';
import { useSettingsScreen } from '@/features/settings/hooks/useSettingsScreen';

interface SectionProps {
  readonly settings: SettingsOverview;
}

/** The settings: appearance, language, data, error log, what the app may send, help (the guided tour among it) and about. */
export default function SettingsScreen(): React.JSX.Element {
  const tr = useT();
  const settings = useSettingsScreen();
  return (
    <Screen scroll padding="xl" gap="xxl" paddingBottom="xxxl" header={<PageHero title={tr.settings.title} onBack={settings.back} />}>
      <AppearanceSection settings={settings} />

      <SettingsSection title={tr.settings.language}>
        <LinkCard
          title={settings.languageName}
          accessibilityLabel={`${tr.settings.language}. ${settings.languageName}`}
          onPress={settings.openLanguages}
        />
      </SettingsSection>

      <SettingsSection title={tr.settings.data} note={tr.settings.dataText}>
        <ActionRows actions={settings.dataActions} />
        {settings.dataNotice ? <NoticeInSight {...settings.dataNotice} /> : null}
      </SettingsSection>

      <SettingsSection title={tr.errorLog.section} note={tr.errorLog.note}>
        <ActionRows actions={settings.logActions} />
      </SettingsSection>

      {settings.telemetrySwitches.length > 0 ? (
        <SettingsSection title={tr.telemetry.section}>
          {settings.telemetrySwitches.map(({ purpose, ...toggle }) => (
            <ToggleCard key={purpose} {...toggle} />
          ))}
        </SettingsSection>
      ) : null}

      <SettingsSection title={tr.feedback.section}>
        <ActionRows actions={settings.helpActions} />
        {settings.helpNotice ? <NoticeInSight {...settings.helpNotice} /> : null}
      </SettingsSection>

      <SettingsSection title={tr.settings.about}>
        <AboutCard version={settings.version} />
        <ActionRows actions={settings.aboutActions} />
      </SettingsSection>
    </Screen>
  );
}

/** The theme, and how the app behaves in the hand. */
function AppearanceSection({ settings }: Readonly<SectionProps>): React.JSX.Element {
  const tr = useT();
  return (
    <SettingsSection title={tr.settings.appearance}>
      <LinkCard
        title={tr.settings.theme}
        value={
          <Body size="body" muted>
            {settings.themeName}
          </Body>
        }
        onPress={settings.openThemes}
      />
      <ToggleCard
        title={tr.settings.roundHighlights}
        sub={tr.settings.roundHighlightsSub}
        value={settings.highlightsOn}
        onChange={settings.setHighlightsOn}
      />
      <ToggleCard title={tr.settings.scorePad} sub={tr.settings.scorePadSub} value={settings.scorePadOn} onChange={settings.setScorePadOn} />
      <ToggleCard title={tr.settings.haptics} sub={tr.settings.hapticsSub} value={settings.hapticsOn} onChange={settings.setHapticsOn} />
      {settings.setKeyHapticsOn ? (
        <ToggleCard
          title={tr.settings.keyHaptics}
          sub={tr.settings.keyHapticsSub}
          value={settings.keyHapticsOn}
          onChange={settings.setKeyHapticsOn}
        />
      ) : null}
      <ToggleCard
        title={tr.settings.keepScreenOn}
        sub={tr.settings.keepScreenOnSub}
        value={settings.keepScreenOn}
        onChange={settings.setKeepScreenOn}
      />
    </SettingsSection>
  );
}
