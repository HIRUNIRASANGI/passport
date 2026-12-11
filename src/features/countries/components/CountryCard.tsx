import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';
import type { CountrySummary } from '../types';
import { FlagImage } from './FlagImage';

type CountryCardProps = {
  country: CountrySummary;
  onPress: (code: string) => void;
  /** Optional slot on the right, e.g. a favourite button. */
  accessory?: React.ReactNode;
  /** Optional content under the text, e.g. a note preview. */
  footer?: React.ReactNode;
};

function CountryCardComponent({ country, onPress, accessory, footer }: CountryCardProps) {
  const theme = useTheme();
  const styles = useStyles();
  const subtitle = [country.capital, country.continent.name].filter(Boolean).join(' · ');

  return (
    <View style={styles.card}>
      <Pressable
        testID={`country-card-${country.code}`}
        accessibilityRole="button"
        accessibilityLabel={`${country.name}, ${subtitle}`}
        accessibilityHint="Opens country details"
        onPress={() => onPress(country.code)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <FlagImage
          code={country.code}
          emoji={country.emoji}
          countryName={country.name}
          width={theme.sizing.flagThumb.width}
          height={theme.sizing.flagThumb.height}
        />
        <View style={styles.text}>
          <AppText variant="heading" numberOfLines={1}>
            {country.name}
          </AppText>
          <View style={styles.metaRow}>
            <AppIcon name="map-pin" size={theme.sizing.iconSm} color={theme.colors.textMuted} />
            <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.flex}>
              {subtitle || 'No capital'}
            </AppText>
          </View>
          {country.currency ? (
            <View style={styles.metaRow}>
              <AppIcon name="credit-card" size={theme.sizing.iconSm} color={theme.colors.textMuted} />
              <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.flex}>
                {country.currency.split(',').join(', ')}
              </AppText>
            </View>
          ) : null}
          {footer}
        </View>
      </Pressable>
      {accessory}
    </View>
  );
}

export const CountryCard = memo(CountryCardComponent);

const useStyles = makeStyles(t =>
  StyleSheet.create({
    card: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: t.colors.surface,
      borderRadius: t.radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      paddingRight: t.spacing.xs,
      overflow: 'hidden',
    },
    main: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      padding: t.spacing.md,
      minHeight: 76,
    },
    pressed: { backgroundColor: t.colors.surfaceMuted },
    text: { flex: 1, gap: t.spacing.xxs },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
    flex: { flex: 1 },
  }),
);
