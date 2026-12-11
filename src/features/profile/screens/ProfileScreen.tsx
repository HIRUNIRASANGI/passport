import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon, AppText, Avatar, Button } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';
import { selectCurrentUser, selectFullName } from '../../auth/authSlice';
import { signOut } from '../../auth/authThunks';

export function ProfileScreen() {
  const theme = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const fullName = useAppSelector(selectFullName);

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'You will need to sign in again to use Passport.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => dispatch(signOut()) },
    ]);
  };

  if (!user) {
    return null;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Avatar name={fullName} imageUrl={user.image} size={theme.sizing.avatarLg} />
        <AppText variant="title" testID="profile-name">
          {fullName}
        </AppText>
        <AppText tone="muted">@{user.username}</AppText>
        <View style={styles.row}>
          <AppIcon name="mail" size={theme.sizing.iconSm} color={theme.colors.textMuted} />
          <AppText tone="muted">{user.email}</AppText>
        </View>
      </View>

      <Button
        testID="logout-button"
        title="Sign out"
        icon="log-out"
        variant="danger"
        onPress={confirmSignOut}
      />
    </ScrollView>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.colors.background },
    content: {
      padding: t.spacing.lg,
      gap: t.spacing.lg,
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
    },
    card: {
      alignItems: 'center',
      gap: t.spacing.sm,
      padding: t.spacing.xl,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
  }),
);
