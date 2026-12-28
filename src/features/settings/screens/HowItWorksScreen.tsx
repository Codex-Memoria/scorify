import React from 'react';
import { TextPage } from '@/features/settings/components/TextPage';
import { useGoBack } from '@/features/settings/hooks/useGoBack';
import { useT } from '@/i18n';

/** What the app does with a game, the data and the network, in plain words. */
export default function HowItWorksScreen(): React.JSX.Element {
  const { howItWorks } = useT();
  const back = useGoBack();

  return <TextPage title={howItWorks.title} intro={howItWorks.intro} sections={howItWorks.sections} onBack={back} />;
}
