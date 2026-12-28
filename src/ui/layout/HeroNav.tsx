import React from 'react';
import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from '@/ui/buttons/IconButton';
import { Label } from '@/ui/typography/Label';
import { Row } from './Row';
import { useT } from '@/i18n';

/** The parts of a header's navigation row, and where its back button leads. */
export interface HeroNavProps {
  readonly label?: string;
  readonly right?: React.ReactNode;
  readonly onBack: () => void;
  readonly backLabel?: string;
}

/** Pulls the row out by the padding around its icons, so the icons line up with the content. */
const ICON_OVERHANG_PT = -12;

/** Back chevron / centred label / right slot row inside a Hero. */
export function HeroNav({ label, right, onBack, backLabel }: Readonly<HeroNavProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row align="center" justify="space-between" style={{ marginHorizontal: ICON_OVERHANG_PT }}>
      <IconButton label={backLabel ?? tr.common.back} onPress={onBack}>
        <ChevronLeft size={th.size.iconLg} color={th.colors.onHero} strokeWidth={th.stroke.regular} />
      </IconButton>
      {label ? (
        <Label heading color={th.colors.heroMuted} numberOfLines={1} style={{ flexShrink: 1, textAlign: 'center' }}>
          {label}
        </Label>
      ) : null}
      <View style={{ minWidth: th.size.touch, alignItems: 'flex-end' }}>{right}</View>
    </Row>
  );
}
