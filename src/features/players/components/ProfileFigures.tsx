import React from 'react';
import type { ProfileFigure } from '@/features/players/utils/profileLabels';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';

/** The headline figures of a profile. */
export interface ProfileFiguresProps {
  readonly figures: readonly ProfileFigure[];
}

interface FigureProps {
  readonly figure: ProfileFigure;
}

interface FigureColumnProps extends FigureProps {
  /** Not the first column: a thin line separates it from the one before. */
  readonly hasDivider: boolean;
}

/**
 * The profile's headline figures: three equal columns in one card at the designed size; at the larger
 * text tiers a third of the width breaks « VICTOIRES » mid-word, so the figures go one under the other.
 */
export function ProfileFigures({ figures }: Readonly<ProfileFiguresProps>): React.JSX.Element {
  const isStacked = useTextScale() !== 'regular';
  if (isStacked) {
    return (
      <Column gap="sm">
        {figures.map((figure) => (
          <StackedFigure key={figure.label} figure={figure} />
        ))}
      </Column>
    );
  }
  return (
    <Card>
      <Row>
        {figures.map((figure, i) => (
          <FigureColumn key={figure.label} figure={figure} hasDivider={i > 0} />
        ))}
      </Row>
    </Card>
  );
}

/** A figure on its own card, its value beside its label. */
function StackedFigure({ figure }: Readonly<FigureProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Card style={{ paddingHorizontal: th.space.lg, paddingVertical: th.space.md }}>
      <Row align="center" justify="space-between" gap="md">
        <Label color={th.colors.textMuted}>{figure.label}</Label>
        <FigureValue figure={figure} />
      </Row>
    </Card>
  );
}

/** A label over its figure, centred: the label wraps between words, never inside one. */
function FigureColumn({ figure, hasDivider }: Readonly<FigureColumnProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column
      flex={1}
      align="center"
      // The columns stretch to the tallest; a shrunk label (« PODESTPLÄTZE ») is shorter, so the value keeps to the bottom.
      justify="space-between"
      gap="sm"
      paddingY="lg"
      paddingX="sm"
      style={hasDivider ? { borderLeftWidth: th.border.regular, borderLeftColor: th.colors.border } : undefined}
    >
      {/* A third of 360 dp holds « VICTOIRES » but not « PODESTPLÄTZE »: one line that shrinks, as the tab bar does, never a word cut in two. */}
      <Label color={th.colors.textMuted} style={{ textAlign: 'center' }} numberOfLines={1} adjustsFontSizeToFit>
        {figure.label}
      </Label>
      <FigureValue figure={figure} />
    </Column>
  );
}

function FigureValue({ figure }: Readonly<FigureProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Title size="headline" bold color={figure.accent ? th.colors.accent : th.colors.text} leading="open">
      {figure.value}
    </Title>
  );
}
