import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import { NoteEditorScreen } from '../features/notes/screens/NoteEditorScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { HeaderGreeting } from './HeaderGreeting';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

const renderHeaderGreeting = () => <HeaderGreeting />;

export function FavouritesNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ title: 'Favourites', headerRight: renderHeaderGreeting }}
      />
      <Stack.Screen
        name="CountryDetails"
        component={CountryDetailsScreen}
        options={{ title: 'Country', headerBackButtonDisplayMode: 'minimal' }}
      />
      <Stack.Screen
        name="NoteEditor"
        component={NoteEditorScreen}
        options={{ title: 'Note', headerBackButtonDisplayMode: 'minimal' }}
      />
    </Stack.Navigator>
  );
}
