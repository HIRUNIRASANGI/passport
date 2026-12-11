import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import {
  AppText,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useResponsiveColumns } from '../../../hooks/useResponsiveColumns';
import type { HomeScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../services/api/errorMessage';
import { makeStyles, useTheme } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useGetCountriesQuery } from '../api/countriesApi';
import { CountryCard } from '../components/CountryCard';
import { SearchBar } from '../components/SearchBar';
import type { CountrySummary } from '../types';
import { continentsOf, filterCountries } from '../utils/countryUtils';

export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const theme = useTheme();
  const styles = useStyles();
  const numColumns = useResponsiveColumns();
  const [search, setSearch] = useState('');
  const [continentCode, setContinentCode] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { data, error, isLoading, isFetching, isError, refetch } =
    useGetCountriesQuery();

  const continents = useMemo(() => continentsOf(data ?? []), [data]);
  const visibleCountries = useMemo(
    () => filterCountries(data ?? [], { query: debouncedSearch, continentCode }),
    [data, debouncedSearch, continentCode],
  );

  const openDetails = useCallback(
    (code: string) => navigation.navigate('CountryDetails', { code }),
    [navigation],
  );

  const clearFilters = useCallback(() => {
    setSearch('');
    setContinentCode(null);
  }, []);

  const renderItem: ListRenderItem<CountrySummary> = useCallback(
    ({ item }) => (
      <View style={numColumns > 1 ? styles.gridItem : undefined}>
        <CountryCard
          country={item}
          onPress={openDetails}
          accessory={<FavouriteButton country={item} />}
        />
      </View>
    ),
    [numColumns, openDetails, styles.gridItem],
  );

  if (isLoading) {
    return <LoadingState message="Loading countries…" />;
  }

  if (isError && !data) {
    return (
      <ErrorState
        title="Couldn't load countries"
        message={getErrorMessage(error)}
        onRetry={refetch}
        retrying={isFetching}
      />
    );
  }

  const header = (
    <View style={styles.header}>
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search by country, capital or code"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label="All"
          selected={continentCode === null}
          onPress={() => setContinentCode(null)}
          testID="chip-all"
        />
        {continents.map(continent => (
          <Chip
            key={continent.code}
            label={continent.name}
            selected={continentCode === continent.code}
            onPress={() =>
              setContinentCode(prev => (prev === continent.code ? null : continent.code))
            }
            testID={`chip-${continent.code}`}
          />
        ))}
      </ScrollView>
      <AppText variant="caption" tone="muted" accessibilityLiveRegion="polite">
        {visibleCountries.length} {visibleCountries.length === 1 ? 'country' : 'countries'}
      </AppText>
    </View>
  );

  const hasFilters = debouncedSearch.trim().length > 0 || continentCode !== null;

  return (
    <FlatList
      key={`columns-${numColumns}`}
      testID="country-list"
      style={styles.list}
      contentContainerStyle={styles.content}
      data={visibleCountries}
      keyExtractor={item => item.code}
      renderItem={renderItem}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? styles.columns : undefined}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      ListEmptyComponent={
        hasFilters ? (
          <EmptyState
            icon="search"
            title="No matches"
            message="No countries match your search. Try a different name or continent."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        ) : (
          <EmptyState
            icon="globe"
            title="No countries yet"
            message="The country list is empty right now. Pull down to refresh."
          />
        )
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={12}
      windowSize={7}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          tintColor={theme.colors.primary}
          colors={[theme.colors.primary]}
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
    header: { gap: t.spacing.md, marginBottom: t.spacing.md },
    chips: { gap: t.spacing.sm, paddingVertical: t.spacing.xs },
    // Half-width cells with padding keep a lone last item at half width too.
    columns: { marginHorizontal: -t.spacing.xs },
    gridItem: { flex: 0.5, paddingHorizontal: t.spacing.xs },
  }),
);
