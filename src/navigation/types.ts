import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Unauthenticated flow. */
export type AuthStackParamList = {
  Login: { registeredName?: string } | undefined;
  Register: undefined;
};

/**
 * Screens shared by the Home and Favourites stacks. Details receives only the
 * country code (never the whole object) and loads its own data.
 */
export type CountryStackParamList = {
  CountryDetails: { code: string };
  NoteEditor: { code: string };
};

export type HomeStackParamList = { Home: undefined } & CountryStackParamList;

export type FavouritesStackParamList = {
  Favourites: undefined;
} & CountryStackParamList;

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type HomeScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type FavouritesScreenProps<T extends keyof FavouritesStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<FavouritesStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type ProfileScreenProps = BottomTabScreenProps<
  MainTabParamList,
  'ProfileTab'
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
