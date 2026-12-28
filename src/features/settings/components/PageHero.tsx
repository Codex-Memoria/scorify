import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Title } from '@/ui/typography/Title';

/** The title of a page opened from the settings, and its back button's action. */
export interface PageHeroProps {
  readonly title: string;
  readonly onBack: () => void;
}

/** The dark header of a settings page: a back button over the page's title. */
export function PageHero({ title, onBack }: Readonly<PageHeroProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Hero paddingTop="sm">
      <HeroNav onBack={onBack} />
      <Title accessibilityRole="header" size="largeTitle" color={th.colors.onHero} style={{ marginTop: th.space.xs }}>
        {title}
      </Title>
    </Hero>
  );
}
