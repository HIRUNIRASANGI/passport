import { useWindowDimensions } from 'react-native';
import { sizing } from '../theme';

/** One column on phones; two on tablets and in wide landscape. */
export function useResponsiveColumns(): number {
  const { width } = useWindowDimensions();
  return width >= sizing.tabletBreakpoint ? 2 : 1;
}
