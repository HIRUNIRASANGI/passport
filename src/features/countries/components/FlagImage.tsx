import React, { useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { AppText } from '../../../components';
import { useTheme } from '../../../theme';
import { flagUrl, type FlagWidth } from '../utils/countryUtils';

type FlagImageProps = {
  code: string;
  emoji: string;
  countryName: string;
  width: number;
  height: number;
  resolution?: FlagWidth;
  style?: StyleProp<ImageStyle>;
};

/** Flag from flagcdn.com. Falls back to the emoji flag if the image fails. */
export function FlagImage({
  code,
  emoji,
  countryName,
  width,
  height,
  resolution = 160,
  style,
}: FlagImageProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const frame = {
    width,
    height,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceMuted,
  };

  if (failed) {
    return (
      <View style={[frame, styles.fallback]} accessibilityLabel={`Flag of ${countryName}`}>
        <AppText style={{ fontSize: height * 0.6 }}>{emoji}</AppText>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: flagUrl(code, resolution) }}
      style={[frame, style]}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessible
      accessibilityLabel={`Flag of ${countryName}`}
      accessibilityIgnoresInvertColors
    />
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
