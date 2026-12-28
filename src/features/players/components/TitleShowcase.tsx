import React from 'react';
import { View } from 'react-native';
import { TitleIcon } from '@/components/TitleIcon';
import type { CollectedTitle } from '@/domain/awards/titleCollection';
import { TITLE_COUNT } from '@/domain/awards/titleCatalog';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { GridRows } from '@/ui/layout/GridRows';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The titles listed, how many of the catalogue the player found, and how the list unfolds. */
export interface TitleShowcaseProps {
  /** Rarest first. */
  readonly titles: readonly CollectedTitle[];
  /** Titles of the catalogue earned: more than `titles` lists while folded. */
  readonly found: number;
  /** Offers « Tout voir » or « Réduire »; false when every title already shows. */
  readonly canExpand: boolean;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
}

interface TitleLineProps {
  readonly title: CollectedTitle;
}

/** The titles a player has earned, two to a row (one at the largest text), and how many are left to discover. */
export function TitleShowcase({ titles, found, canExpand, isExpanded, onToggle }: Readonly<TitleShowcaseProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const perRow = useTextScale() === 'largest' ? 1 : 2;
  return (
    <Column gap="md">
      <Row justify="space-between" align="center">
        <Label>
          {tr.profile.showcase} · {tr.profile.showcaseCount(found, TITLE_COUNT)}
        </Label>
        {canExpand ? <TextLink label={isExpanded ? tr.profile.collapse : tr.profile.seeAll} onPress={onToggle} size="small" weight="semi" /> : null}
      </Row>
      <Card style={{ padding: th.space.lg, gap: th.space.sm }}>
        {titles.length === 0 ? (
          <Body muted>{tr.profile.noTitles}</Body>
        ) : (
          <GridRows items={titles} perRow={perRow} gap="sm">
            {(title) => (
              // A bare cell: Yoga adds a flex item's padding and border to its share, so the padded line would outgrow the row's filler.
              <View key={title.id} style={{ flex: 1 }}>
                <TitleLine title={title} />
              </View>
            )}
          </GridRows>
        )}
        {found < TITLE_COUNT ? (
          <Body size="small" muted>
            {tr.profile.toDiscover(TITLE_COUNT - found)}
          </Body>
        ) : null}
      </Card>
    </Column>
  );
}

/** An earned title, its icon in its rarity colour, with how many times it was earned: a plain line, the card being the only box. */
function TitleLine({ title }: Readonly<TitleLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const color = th.colors.rarityOnSurface[title.rarity];
  return (
    <Row
      align="center"
      gap="sm"
      paddingY="xs"
      accessible
      accessibilityLabel={`${tr.titles.names[title.id]}, ${tr.titles.rarity[title.rarity]}, ${tr.profile.titleTimes(title.count)}`}
    >
      <TitleIcon id={title.id} size={th.size.iconSm} color={color} strokeWidth={th.stroke.bold} />
      {/* A long name (« Pédaler dans la choucroute ») wraps in its column rather than widening it. */}
      <Body size="small" weight="semi" style={{ flexShrink: 1 }}>
        {tr.titles.names[title.id]}
      </Body>
      <Body size="footnote" muted>
        {tr.profile.titleTimes(title.count)}
      </Body>
    </Row>
  );
}
