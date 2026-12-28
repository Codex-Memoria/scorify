import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { NumberField } from '@/ui/forms/NumberField';

const THOUSAND = fr.format.score(1000);

describe('NumberField', () => {
  it('reports each valid number as it is typed', async () => {
    const onChange = jest.fn();
    await renderApp(<NumberField value={1000} onChange={onChange} label="Cible" />);
    const field = screen.getByLabelText('Cible');
    expect(field).toHaveDisplayValue(THOUSAND);

    await fireEvent.changeText(field, '1 500');

    expect(onChange).toHaveBeenCalledWith(1500);
  });

  it('keeps an invalid number out of its report and shows the last valid value once the field is left', async () => {
    const onChange = jest.fn();
    await renderApp(<NumberField value={1000} onChange={onChange} label="Cible" />);
    const field = screen.getByLabelText('Cible');

    await fireEvent.changeText(field, '0');
    await fireEvent(field, 'endEditing');

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Cible')).toHaveDisplayValue(THOUSAND);
  });

  it('shows a dash and cannot be edited while off', async () => {
    await renderApp(<NumberField value={undefined} onChange={() => {}} label="Tours" />);
    const field = screen.getByLabelText('Tours');
    expect(field).toHaveDisplayValue('—');
    expect(field).toBeDisabled();
  });

  it('is at least the touch target tall, highlighted or not', async () => {
    await renderApp(
      <>
        <NumberField value={10} onChange={() => {}} label="Cible" />
        <NumberField value={10} onChange={() => {}} label="Objectif" strong />
      </>
    );

    expect(screen.getByLabelText('Cible')).toHaveStyle({ minHeight: classic.size.touch });
    expect(screen.getByLabelText('Objectif')).toHaveStyle({ minHeight: classic.size.touch });
  });
});
