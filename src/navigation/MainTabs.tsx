import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { useAppSelector } from '../app/hooks';
import { AppIcon } from '../components';
import { selectFavouriteCount } from '../features/favourites/favouritesSlice';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { useTheme } from '../theme';
import { FavouritesNavigator } from './FavouritesNavigator';
import { HomeNavigator } from './HomeNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  HomeTab: 'compass',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

const tabIcon =
  (routeName: keyof MainTabParamList) =>
  ({ color, size }: { color: string; size: number }) =>
    <AppIcon name={TAB_ICONS[routeName]} color={color} size={size} />;

export function MainTabs() {
  const theme = useTheme();
  const favouriteCount = useAppSelector(selectFavouriteCount);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: tabIcon(route.name),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ title: 'Explore', headerShown: false }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesNavigator}
        options={{
          title: 'Favourites',
          headerShown: false,
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.favourite },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
