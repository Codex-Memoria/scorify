import type { LocaleSetting } from '@/i18n';
import { LANGUAGE_NAMES, useI18n } from '@/i18n';
import { entriesOf } from '@/lib/records';
import type { LanguageOption } from '@/features/settings/components/LanguagePicker';
import { useGoBack } from '@/features/settings/hooks/useGoBack';

/** The languages on offer, the one chosen, and what picking one does. */
export interface LanguagesOverview {
  readonly languages: readonly LanguageOption[];
  readonly current: LocaleSetting;
  readonly choose: (value: LocaleSetting) => void;
  readonly goBack: () => void;
}

/** Reads the language setting and switches the app to the one picked. */
export function useLanguageScreen(): LanguagesOverview {
  const goBack = useGoBack();
  const { tr, setting, setSetting } = useI18n();
  return { languages: languageOptions(tr.settings.languageSystem), current: setting, choose: setSetting, goBack };
}

/** The phone's language first, then every language by its own name. */
function languageOptions(systemLabel: string): LanguageOption[] {
  const named = entriesOf(LANGUAGE_NAMES).map(([value, label]) => ({ value, label }));
  return [{ value: 'system', label: systemLabel }, ...named];
}
