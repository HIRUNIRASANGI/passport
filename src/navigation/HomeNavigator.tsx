import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { HomeScreen } from '../features/countries/screens/HomeScreen';
import { HeaderGreeting } from './HeaderGreeting';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const renderHeaderGreeting = () => <HeaderGreeting />;

export function HomeNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Explore', headerRight: renderHeaderGreeting }}
      />
    </Stack.Navigator>
  );
}
