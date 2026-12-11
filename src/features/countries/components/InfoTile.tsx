import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';

type InfoTileProps = {
  icon: string;
  label: string;
  value: string;
  testID?: string;
};

export function InfoTile({ icon, label, value, testID }: InfoTileProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.tile} testID={testID} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.iconWrap}>
        <AppIcon name={icon} size={theme.sizing.iconMd} color={theme.colors.primary} />
      </View>
      <View style={styles.text}>
        <AppText variant="caption" tone="muted">
          {label}
        </AppText>
        <AppText variant="label" numberOfLines={2}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    tile: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      padding: t.spacing.md,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      minHeight: 64,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: { flex: 1, gap: t.spacing.xxs },
  }),
);
