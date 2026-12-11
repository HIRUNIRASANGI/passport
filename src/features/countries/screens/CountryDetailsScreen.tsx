import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useLayoutEffect } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppText, ErrorState, LoadingState } from '../../../components';
import type { CountryStackParamList } from '../../../navigation/types';
import { getErrorMessage } from '../../../services/api/errorMessage';
import { makeStyles, useTheme } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { NoteSection } from '../../notes/components/NoteSection';
import { useGetCountryQuery } from '../api/countriesApi';
import { FlagImage } from '../components/FlagImage';
import { InfoTile } from '../components/InfoTile';
import {
  formatCallingCodes,
  formatCodes,
  summariseList,
} from '../utils/countryUtils';

type DetailsRoute = RouteProp<CountryStackParamList, 'CountryDetails'>;
type DetailsNavigation = NativeStackNavigationProp<CountryStackParamList, 'CountryDetails'>;

/**
 * Shared by the Home and Favourites stacks. Receives only the country code and
 * loads its own data. RTK Query serves it from cache when it is already there.
 */
export function CountryDetailsScreen() {
  const theme = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const { params } = useRoute<DetailsRoute>();
  const navigation = useNavigation<DetailsNavigation>();
  const { data: country, error, isLoading, isFetching, refetch } =
    useGetCountryQuery(params.code);

  useLayoutEffect(() => {
    navigation.setOptions({ title: country?.name ?? 'Country' });
  }, [navigation, country?.name]);

  if (isLoading) {
    return <LoadingState message="Loading country…" />;
  }

  if (!country) {
    return (
      <ErrorState
        title="Couldn't load this country"
        message={getErrorMessage(error)}
        onRetry={refetch}
        retrying={isFetching}
      />
    );
  }

  const isWide = width >= theme.sizing.tabletBreakpoint;
  const contentWidth = Math.min(width, theme.sizing.maxContentWidth) - theme.spacing.lg * 2;
  const flagWidth = isWide ? contentWidth * 0.4 : contentWidth;
  const languages = country.languages.map(l => l.name);
  const regions = country.states.map(s => s.name);

  return (
    <ScrollView
      testID="country-details"
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          tintColor={theme.colors.primary}
          colors={[theme.colors.primary]}
        />
      }
    >
      <View style={[styles.top, isWide && styles.topWide]}>
        <FlagImage
          code={country.code}
          emoji={country.emoji}
          countryName={country.name}
          width={flagWidth}
          height={flagWidth * (2 / 3)}
          resolution={640}
          style={styles.flag}
        />
        <View style={[styles.titleBlock, isWide && styles.flex]}>
          <AppText variant="display" accessibilityRole="header" testID="country-name">
            {country.name} {country.emoji}
          </AppText>
          {country.native && country.native !== country.name ? (
            <AppText tone="muted">{country.native}</AppText>
          ) : null}
          <AppText variant="caption" tone="muted">
            ISO code {country.code}
          </AppText>
          <View style={styles.actions}>
            <FavouriteButton country={country} variant="full" />
          </View>
        </View>
      </View>

      <NoteSection
        code={country.code}
        countryName={country.name}
        onEdit={() => navigation.navigate('NoteEditor', { code: country.code })}
      />

      <View style={styles.grid}>
        {[
          { icon: 'map-pin', label: 'Capital', value: country.capital ?? '—' },
          { icon: 'globe', label: 'Continent', value: country.continent.name },
          { icon: 'credit-card', label: 'Currency', value: formatCodes(country.currency) },
          { icon: 'phone', label: 'Calling code', value: formatCallingCodes(country.phone) },
          { icon: 'message-circle', label: 'Languages', value: summariseList(languages, 2) },
          {
            icon: 'layers',
            label: 'Regions',
            value: regions.length ? `${regions.length} listed` : 'None listed',
          },
        ].map(tile => (
          <View key={tile.label} style={isWide ? styles.cellThird : styles.cellHalf}>
            <InfoTile {...tile} />
          </View>
        ))}
      </View>

      {languages.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="heading">Languages</AppText>
          <View style={styles.tags}>
            {country.languages.map(language => (
              <View key={language.code} style={styles.tag}>
                <AppText variant="caption">
                  {language.name}
                  {language.native && language.native !== language.name
                    ? ` · ${language.native}`
                    : ''}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {regions.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="heading">Regions</AppText>
          <AppText tone="muted">{summariseList(regions, 12)}</AppText>
        </View>
      ) : null}
    </ScrollView>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.colors.background },
    content: {
      padding: t.spacing.lg,
      paddingBottom: t.spacing.xxxl,
      gap: t.spacing.xl,
      width: '100%',
      maxWidth: t.sizing.maxContentWidth,
      alignSelf: 'center',
    },
    top: { gap: t.spacing.lg },
    topWide: { flexDirection: 'row', alignItems: 'center' },
    flag: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      borderRadius: t.radius.lg,
    },
    titleBlock: { gap: t.spacing.xs },
    actions: { marginTop: t.spacing.sm },
    flex: { flex: 1 },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -t.spacing.xs,
      rowGap: t.spacing.sm,
    },
    cellHalf: { width: '50%', paddingHorizontal: t.spacing.xs },
    cellThird: { width: '33.333%', paddingHorizontal: t.spacing.xs },
    section: { gap: t.spacing.sm },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
    tag: {
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.xs,
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.surfaceMuted,
    },
  }),
);
