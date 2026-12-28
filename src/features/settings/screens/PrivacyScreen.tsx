import React from 'react';
import { TextPage } from '@/features/settings/components/TextPage';
import { usePrivacyScreen } from '@/features/settings/hooks/usePrivacyScreen';
import { useT } from '@/i18n';

/** The privacy policy, readable offline. */
export default function PrivacyScreen(): React.JSX.Element {
  const { privacy } = useT();
  const { back } = usePrivacyScreen();

  return <TextPage title={privacy.title} intro={privacy.intro} sections={privacy.sections} footnote={privacy.updated} onBack={back} />;
}
