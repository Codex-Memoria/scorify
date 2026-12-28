import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { TextField } from '@/ui/forms/TextField';

describe('TextField', () => {
  it('reports what is typed in it, under the label a screen reader reads', async () => {
    const onChangeText = jest.fn();
    await renderApp(<TextField label="Nom du joueur" value="" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText('Nom du joueur'), 'Léa');

    expect(onChangeText).toHaveBeenCalledWith('Léa');
  });

  it('sets each variant in its own face of the theme, bold ones in the heavier cut', async () => {
    await renderApp(
      <>
        <TextField label="Nom" value="" />
        <TextField label="Prénom" variant="formLarge" value="" />
        <TextField label="Équipe" variant="heading" bold value="" />
        <TextField label="Jeu" variant="heroTitle" value="" />
        <TextField label="Points" variant="score" bold value="" />
        <TextField label="Recherche" variant="bare" value="" />
      </>
    );

    expect(screen.getByLabelText('Nom')).toHaveStyle({ fontFamily: classic.fonts.body });
    expect(screen.getByLabelText('Prénom')).toHaveStyle({ fontFamily: classic.fonts.bodySemi });
    expect(screen.getByLabelText('Équipe')).toHaveStyle({ fontFamily: classic.fonts.displayBold });
    expect(screen.getByLabelText('Jeu')).toHaveStyle({ fontFamily: classic.fonts.display });
    expect(screen.getByLabelText('Points')).toHaveStyle({ fontFamily: classic.fonts.monoBold });
    expect(screen.getByLabelText('Recherche')).toHaveStyle({ fontFamily: classic.fonts.body });
  });

  it('frames form fields with the control radius and the touch height of the theme', async () => {
    await renderApp(<TextField label="Nom" value="" />);

    // At least the touch height, never a fixed one: larger system text grows the field.
    expect(screen.getByLabelText('Nom')).toHaveStyle({
      minHeight: classic.size.touch,
      height: undefined,
      borderRadius: classic.radius.control,
      borderColor: classic.colors.inputBorder,
    });
  });

  it('outlines an invalid field in the danger colour', async () => {
    await renderApp(<TextField label="Nom" variant="formLarge" invalid value="" />);

    expect(screen.getByLabelText('Nom')).toHaveStyle({ borderColor: classic.colors.danger });
  });
});
