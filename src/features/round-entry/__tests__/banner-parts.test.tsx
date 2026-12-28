import { Text } from 'react-native';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { BannerParts } from '@/features/round-entry/components/BannerParts';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

const renderParts = async () =>
  renderApp(
    <Text>
      <BannerParts parts={['Ana franchit ', { score: 6000 }, ' : la partie se termine.']} />
    </Text>
  );

describe('banner parts', () => {
  it('reads the plain parts as they are, around the score formatted', async () => {
    await renderParts();

    expect(screen.getByText(/Ana franchit/)).toHaveTextContent(`Ana franchit ${fr.format.score(6000)} : la partie se termine.`);
  });
});
