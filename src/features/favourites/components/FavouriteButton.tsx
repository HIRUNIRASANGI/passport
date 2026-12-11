import React from 'react';
import { Button, IconButton } from '../../../components';
import { useTheme } from '../../../theme';
import type { CountrySummary } from '../../countries/types';
import { useFavouriteToggle } from '../hooks/useFavouriteToggle';

type FavouriteButtonProps = {
  country: CountrySummary;
  /** 'icon' for cards and headers, 'full' for a labelled button. */
  variant?: 'icon' | 'full';
};

export function FavouriteButton({ country, variant = 'icon' }: FavouriteButtonProps) {
  const theme = useTheme();
  const { isFavourite, toggle } = useFavouriteToggle(country);
  const label = isFavourite
    ? `Remove ${country.name} from favourites`
    : `Add ${country.name} to favourites`;

  if (variant === 'full') {
    return (
      <Button
        testID={`favourite-button-${country.code}`}
        title={isFavourite ? 'Saved to favourites' : 'Add to favourites'}
        icon="heart"
        variant={isFavourite ? 'danger' : 'primary'}
        onPress={toggle}
        accessibilityHint={label}
      />
    );
  }

  return (
    <IconButton
      testID={`favourite-toggle-${country.code}`}
      icon="heart"
      accessibilityLabel={label}
      selected={isFavourite}
      color={isFavourite ? theme.colors.favourite : theme.colors.textMuted}
      backgroundColor={isFavourite ? theme.colors.favouriteMuted : undefined}
      onPress={toggle}
    />
  );
}
