import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { CountrySummary } from '../../countries/types';
import { selectHasNote } from '../../notes/notesSlice';
import { favouriteAdded, favouriteRemoved, selectIsFavourite } from '../favouritesSlice';

export function useFavouriteToggle(country: CountrySummary) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state => selectIsFavourite(state, country.code));
  const hasNote = useAppSelector(state => selectHasNote(state, country.code));

  const toggle = useCallback(() => {
    if (!isFavourite) {
      dispatch(favouriteAdded(country));
      return;
    }
    if (!hasNote) {
      dispatch(favouriteRemoved(country.code));
      return;
    }
    // Removing the favourite also deletes its note and photo, so confirm first.
    Alert.alert(
      'Remove from favourites?',
      `Your note and photo for ${country.name} will also be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => dispatch(favouriteRemoved(country.code)),
        },
      ],
    );
  }, [dispatch, country, isFavourite, hasNote]);

  return { isFavourite, toggle };
}
