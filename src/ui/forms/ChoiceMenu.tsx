import React from 'react';
import { ChevronDown } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { SegmentedProps } from '@/ui/forms/Segmented';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** A choice, and what stands before its text, such as the avatar of the player chosen. */
export interface ChoiceMenuProps<T extends string> extends SegmentedProps<T> {
  readonly leading?: React.ReactNode;
}

/** The menu row: the group's name and the chosen option, a chevron at its edge, like a field; its options open in a sheet. */
export function ChoiceMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = 'surface',
  leading,
}: Readonly<ChoiceMenuProps<T>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const dialogs = useDialogs();
  const look = th.segment[tone];
  const chosen = options.find((o) => o.value === value)?.label ?? '';
  const text = tr.common.labelled(label, chosen);
  const open = async (): Promise<void> => {
    const next = await dialogs.choose(
      label,
      '',
      options.map((o) => ({ key: o.value, text: o.label, selected: o.value === value }))
    );
    if (next !== null) onChange(next);
  };
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityLabel={text}
      onPress={() => void open()}
      style={{
        minHeight: th.size.touch,
        borderRadius: look.radius,
        backgroundColor: look.track,
        paddingHorizontal: th.space.lg,
        paddingVertical: th.space.sm,
      }}
    >
      <Row align="center" justify="space-between" gap="sm" style={{ flex: 1 }}>
        {leading}
        <Body size={look.fontSize} weight="heavy" color={look.text} style={{ flexGrow: 1, flexShrink: 1 }}>
          {text}
        </Body>
        <ChevronDown size={th.size.iconMd} color={look.text} strokeWidth={th.stroke.bold} />
      </Row>
    </Tappable>
  );
}
