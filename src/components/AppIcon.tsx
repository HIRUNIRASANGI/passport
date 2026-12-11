import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme';

export type AppIconProps = {
  /** Feather icon name, see https://feathericons.com */
  name: string;
  size?: number;
  color?: string;
};

/** The only icon component in the app, so every icon is a Feather icon. */
export function AppIcon({ name, size, color }: AppIconProps) {
  const theme = useTheme();
  return (
    <Feather
      name={name}
      size={size ?? theme.sizing.iconMd}
      color={color ?? theme.colors.text}
    />
  );
}
