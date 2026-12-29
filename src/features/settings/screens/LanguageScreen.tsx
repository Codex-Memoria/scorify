import React from 'react';
import { useT } from '@/i18n';
import { Screen } from '@/ui/layout/Screen';
import { LanguagePicker } from '@/features/settings/components/LanguagePicker';
import { PageHero } from '@/features/settings/components/PageHero';
import { useLanguageScreen } from '@/features/settings/hooks/useLanguageScreen';

/** The languages of the app: picking one switches to it at once, and the page stays. */
export default function LanguageScreen(): React.JSX.Element {
  const tr = useT();
  const { languages, current, choose, goBack } = useLanguageScreen();
  return (
    <Screen scroll padding="xl" paddingBottom="xxxl" header={<PageHero title={tr.settings.language} onBack={goBack} />}>
      <LanguagePicker label={tr.settings.language} options={languages} selected={current} onSelect={choose} />
    </Screen>
  );
}
