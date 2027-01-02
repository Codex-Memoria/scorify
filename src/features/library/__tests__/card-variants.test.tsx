import { beforeEach, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import TemplateEditor from '@/features/library/screens/TemplateEditorScreen';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
  setParams({ id: 't1' });
});

it.each([
  ['klaverjas', { fourJacks: 200, kraakMultipliesRoem: false, defensePit: true }, [fr.cardVariants.kraakMultipliesRoem, fr.cardVariants.defensePit]],
  ['skat', { kontra: true, tournament: true }, [fr.cardVariants.kontra, fr.cardVariants.tournament]],
  ['doppelkopf', { bock: true }, [fr.cardVariants.bock]],
  ['manille', { contre: true }, [fr.cardVariants.kontra]],
  ['hearts', { jackOfDiamonds: true }, [fr.hearts.jackVariant]],
] as const)('saves the variants chosen for a %s game', async (calculator, variants, switches) => {
  await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Cartes', calculator });
  await renderApp(<TemplateEditor />);

  for (const name of switches) await userEvent.press(screen.getByRole('switch', { name }));
  if (calculator === 'klaverjas') await userEvent.press(screen.getByRole('radio', { name: '200' }));
  await userEvent.press(screen.getByRole('button', { name: 'OK' }));

  await waitFor(() => expect(testApp().store.getState().templates[0]?.[calculator]).toEqual(variants));
});
