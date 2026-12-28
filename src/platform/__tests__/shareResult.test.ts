import { describe, expect, it, jest } from '@jest/globals';

// The captures still on disk, and those shared.
const mockOnDisk = new Set<string>();
const mockShared: string[] = [];
let mockNext = 0;
const mockCapture = { refused: false };
jest.mock('react-native-view-shot', () => ({
  captureRef: async () => {
    if (mockCapture.refused) throw new Error('view not laid out');
    const uri = `capture-${++mockNext}.png`;
    mockOnDisk.add(uri);
    return uri;
  },
  releaseCapture: (uri: string) => mockOnDisk.delete(uri),
}));
jest.mock('expo-sharing', () => ({ shareAsync: async (uri: string) => void mockShared.push(uri) }));

const { createResultSharing } = jest.requireActual<typeof import('@/platform/shareResult')>('@/platform/shareResult');

describe('result sharing', () => {
  it('shares each capture and keeps only the last one on disk', async () => {
    const sharing = createResultSharing();

    await sharing.shareView({ current: null }, 'Partager');
    await sharing.shareView({ current: null }, 'Partager');

    expect(mockShared).toEqual(['capture-1.png', 'capture-2.png']);
    expect([...mockOnDisk]).toEqual(['capture-2.png']);
  });

  it('names a capture the phone refused, with its error as the cause', async () => {
    mockCapture.refused = true;

    await expect(createResultSharing().shareView({ current: null }, 'Partager')).rejects.toMatchObject({
      message: 'Sharing the result failed',
      cause: { message: 'view not laid out' },
    });
  });
});
