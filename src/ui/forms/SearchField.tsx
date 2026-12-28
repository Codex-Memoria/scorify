import React from 'react';
import type { ViewStyle } from 'react-native';
import { Search } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Row } from '@/ui/layout/Row';
import { TextField } from './TextField';
import type { Tone } from '@/ui/layout/tone';

/** A search box's text, its hint, what a screen reader calls it and the background it sits on. */
export interface SearchFieldProps {
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder: string;
  readonly label: string;
  /** On the page background it is outlined on the surface colour; on a sheet (default) its box is filled. */
  readonly tone?: Extract<Tone, 'surface' | 'page'>;
}

/** A search box with its magnifier, as at the top of the game pickers and the players list. */
export function SearchField({ value, onChangeText, placeholder, label, tone = 'surface' }: Readonly<SearchFieldProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row align="center" gap="sm" paddingX="md" style={frameOf(th, tone)}>
      <Search size={th.size.iconMd} color={th.colors.textMuted} strokeWidth={th.stroke.regular} />
      <TextField
        variant="bare"
        // On the page background the text is set a step smaller (body) than in a sheet (callout).
        size={tone === 'page' ? 'body' : undefined}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        label={label}
      />
    </Row>
  );
}

function frameOf(th: Theme, tone: NonNullable<SearchFieldProps['tone']>): ViewStyle {
  const frame: ViewStyle = { minHeight: th.size.touch, borderRadius: th.radius.control };
  if (tone === 'surface') return { ...frame, backgroundColor: th.colors.surfaceAlt };
  return { ...frame, borderWidth: 1, borderColor: th.colors.inputBorder, backgroundColor: th.colors.surface };
}
