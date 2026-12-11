import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { AppText, Avatar } from '../components';
import { selectCurrentUser, selectFirstName, selectFullName } from '../features/auth/authSlice';
import { makeStyles } from '../theme';

/** Header item with the signed-in user's name and avatar; opens Profile. */
export function HeaderGreeting() {
  const styles = useStyles();
  const navigation = useNavigation();
  const user = useAppSelector(selectCurrentUser);
  const firstName = useAppSelector(selectFirstName);
  const fullName = useAppSelector(selectFullName);

  return (
    <Pressable
      testID="header-greeting"
      accessibilityRole="button"
      accessibilityLabel={`Signed in as ${fullName}. Open profile`}
      onPress={() => navigation.navigate('Main', { screen: 'ProfileTab' })}
      style={styles.container}
    >
      <AppText variant="label" numberOfLines={1} style={styles.name}>
        Hi, {firstName}
      </AppText>
      <Avatar name={fullName || firstName} imageUrl={user?.image} size={32} />
    </Pressable>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      minHeight: t.sizing.touchTarget,
      paddingLeft: t.spacing.sm,
    },
    name: { maxWidth: 120 },
  }),
);
