import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { classic } from '@/theme/themes';
import { Pressable } from '@/ui/buttons/Pressable';

/** What went wrong, under an optional title, and what the retry button does. */
export interface FallbackScreenProps {
  readonly title?: string;
  readonly body: string;
  readonly retryLabel: string;
  readonly onRetry: () => void;
  /** A second way out under the retry button, such as sharing the error log. */
  readonly link?: { readonly label: string; readonly onPress: () => void };
}

const colors = classic.colors;
const { space, size, type, opacity } = classic;

// The system face and the default theme's colours: this screen may show before the theme provider
// exists or its fonts have loaded, so it cannot use the typography primitives, which read the provider.
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxxl, gap: space.lg },
  title: { fontSize: type.titleLarge, fontWeight: '700', color: colors.text, textAlign: 'center' },
  body: { fontSize: type.callout, color: colors.textMuted, textAlign: 'center' },
  retry: {
    marginTop: space.md,
    minHeight: size.control,
    paddingHorizontal: space.xxl,
    borderRadius: classic.radius.button,
    backgroundColor: colors.hero,
    justifyContent: 'center',
  },
  retryLabel: { fontSize: type.lead, fontWeight: '700', color: colors.onHero },
  link: { minHeight: size.touch, paddingHorizontal: space.lg, justifyContent: 'center' },
  linkLabel: { fontSize: type.callout, fontWeight: '600', color: colors.text, textDecorationLine: 'underline' },
  pressed: { opacity: opacity.pressed },
});

/** What shows when the app cannot show its screens: what went wrong, a retry button and maybe a link. */
export function FallbackScreen({ title, body, retryLabel, onRetry, link }: Readonly<FallbackScreenProps>): React.JSX.Element {
  return (
    // Scrolls, so the largest text size never pushes the retry button off the screen.
    <ScrollView testID="fallback-page" style={styles.page} contentContainerStyle={styles.content}>
      {title ? (
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      ) : null}
      <Text style={styles.body}>{body}</Text>
      <Pressable onPress={onRetry} accessibilityRole="button" style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
        <Text style={styles.retryLabel}>{retryLabel}</Text>
      </Pressable>
      {link ? (
        <Pressable onPress={link.onPress} accessibilityRole="button" style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <Text style={styles.linkLabel}>{link.label}</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
