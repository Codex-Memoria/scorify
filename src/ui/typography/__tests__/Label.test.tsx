import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { Label } from '@/ui/typography/Label';

describe('Label', () => {
  it('titles a section for screen readers only when it heads one', async () => {
    await renderApp(
      <>
        <Label heading>Règles</Label>
        <Label>Main</Label>
      </>
    );

    expect(screen.getByRole('header', { name: 'Règles' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Main' })).not.toBeOnTheScreen();
  });
});
