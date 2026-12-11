import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { CountrySummary } from '../../countries/types';
import { favouriteAdded, favouriteRemoved, selectIsFavourite } from '../favouritesSlice';

export function useFavouriteToggle(country: CountrySummary) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state => selectIsFavourite(state, country.code));

  const toggle = useCallback(() => {
    if (isFavourite) {
      dispatch(favouriteRemoved(country.code));
    } else {
      dispatch(favouriteAdded(country));
    }
  }, [dispatch, country, isFavourite]);

  return { isFavourite, toggle };
}
