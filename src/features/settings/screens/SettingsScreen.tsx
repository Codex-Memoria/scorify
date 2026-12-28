import React from 'react';
import { useT } from '@/i18n';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { AboutCard } from '@/features/settings/components/AboutCard';
import { ActionRows } from '@/features/settings/components/ActionRows';
import { LanguagePicker } from '@/features/settings/components/LanguagePicker';
import { LinkCard } from '@/features/settings/components/LinkCard';
import { PageHero } from '@/features/settings/components/PageHero';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { ToggleCard } from '@/features/settings/components/ToggleCard';
import type { SettingsOverview } from '@/features/settings/hooks/useSettingsScreen';
import { useSettingsScreen } from '@/features/settings/hooks/useSettingsScreen';

interface SectionProps {
  readonly settings: SettingsOverview;
}

/** The settings: appearance, language, data, error log, what the app may send, help and about. */
export default function SettingsScreen(): React.JSX.Element {
  const tr = useT();
  const settings = useSettingsScreen();
  return (
    <Screen scroll padding="xl" gap="xxl" paddingBottom="xxxl" header={<PageHero title={tr.settings.title} onBack={settings.back} />}>
      <AppearanceSection settings={settings} />

      <SettingsSection title={tr.settings.language}>
        <LanguagePicker label={tr.settings.language} options={settings.languages} selected={settings.language} onSelect={settings.setLanguage} />
      </SettingsSection>

      <SettingsSection title={tr.settings.data} note={tr.settings.dataText}>
        <ActionRows actions={settings.dataActions} />
        {settings.dataNotice ? <NoticeBanner {...settings.dataNotice} /> : null}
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

      {settings.helpActions.length > 0 ? (
        <SettingsSection title={tr.feedback.section}>
          <ActionRows actions={settings.helpActions} />
          {settings.helpNotice ? <NoticeBanner {...settings.helpNotice} /> : null}
        </SettingsSection>
      ) : null}

      <SettingsSection title={tr.settings.about}>
        <AboutCard version={settings.version} />
        <ActionRows actions={settings.aboutActions} />
      </SettingsSection>
    </Screen>
  );
}

/** The theme and the round highlights. */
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
      <ToggleCard title={tr.settings.haptics} sub={tr.settings.hapticsSub} value={settings.hapticsOn} onChange={settings.setHapticsOn} />
      <ToggleCard
        title={tr.settings.keepScreenOn}
        sub={tr.settings.keepScreenOnSub}
        value={settings.keepScreenOn}
        onChange={settings.setKeepScreenOn}
      />
    </SettingsSection>
  );
}
