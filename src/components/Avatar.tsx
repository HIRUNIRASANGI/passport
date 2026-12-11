import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

type AvatarProps = {
  name: string;
  imageUrl?: string;
  size?: number;
};

export const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]!.toUpperCase())
    .join('');

export function Avatar({ name, imageUrl, size }: AvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const dimension = size ?? theme.sizing.avatar;
  const shape = {
    width: dimension,
    height: dimension,
    borderRadius: dimension / 2,
    backgroundColor: theme.colors.primaryMuted,
  };

  if (imageUrl && !failed) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={shape}
        onError={() => setFailed(true)}
        accessibilityIgnoresInvertColors
        accessible
        accessibilityLabel={`${name} avatar`}
      />
    );
  }

  return (
    <View style={[shape, styles.fallback]} accessibilityLabel={`${name} avatar`}>
      <AppText
        variant="label"
        tone="primary"
        style={{ fontSize: dimension * 0.38 }}
      >
        {initialsOf(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
