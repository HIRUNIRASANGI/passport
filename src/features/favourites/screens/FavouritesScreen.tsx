import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import { AppText, EmptyState } from '../../../components';
import { useResponsiveColumns } from '../../../hooks/useResponsiveColumns';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { makeStyles } from '../../../theme';
import { CountryCard } from '../../countries/components/CountryCard';
import { NoteBadge } from '../../notes/components/NoteBadge';
import { FavouriteButton } from '../components/FavouriteButton';
import { selectFavourites, type FavouriteCountry } from '../favouritesSlice';

export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const styles = useStyles();
  const numColumns = useResponsiveColumns();
  const favourites = useAppSelector(selectFavourites);

  const openDetails = useCallback(
    (code: string) => navigation.navigate('CountryDetails', { code }),
    [navigation],
  );

  const renderItem: ListRenderItem<FavouriteCountry> = useCallback(
    ({ item }) => (
      <View style={numColumns > 1 ? styles.gridItem : undefined}>
        <CountryCard
          country={item}
          onPress={openDetails}
          accessory={<FavouriteButton country={item} />}
          footer={<NoteBadge code={item.code} />}
        />
      </View>
    ),
    [numColumns, openDetails, styles.gridItem],
  );

  return (
    <FlatList
      key={`columns-${numColumns}`}
      testID="favourites-list"
      style={styles.list}
      contentContainerStyle={styles.content}
      data={favourites}
      keyExtractor={item => item.code}
      renderItem={renderItem}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? styles.columns : undefined}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={
        favourites.length > 0 ? (
          <AppText variant="caption" tone="muted" style={styles.header}>
            {favourites.length} saved {favourites.length === 1 ? 'country' : 'countries'}
          </AppText>
        ) : null
      }
      ListEmptyComponent={
        <EmptyState
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any country to save it to your travel wishlist, then add a note and photo."
          actionLabel="Explore countries"
          onAction={() => navigation.navigate('HomeTab', { screen: 'Home' })}
        />
      }
    />
  );
}

function Separator() {
  return <View style={separatorStyles.separator} />;
}

const separatorStyles = StyleSheet.create({ separator: { height: 12 } });

const useStyles = makeStyles(t =>
  StyleSheet.create({
    list: { flex: 1, backgroundColor: t.colors.background },
    content: {
      padding: t.spacing.lg,
      paddingBottom: t.spacing.xxl,
      width: '100%',
      maxWidth: t.sizing.maxContentWidth,
      alignSelf: 'center',
      flexGrow: 1,
    },
    header: { marginBottom: t.spacing.md },
    columns: { marginHorizontal: -t.spacing.xs },
    gridItem: { flex: 0.5, paddingHorizontal: t.spacing.xs },
  }),
);
