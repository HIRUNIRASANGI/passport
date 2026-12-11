import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon, AppText, Avatar, Button } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';
import { selectCurrentUser, selectFullName } from '../../auth/authSlice';
import { signOut } from '../../auth/authThunks';
import { selectFavouriteCount } from '../../favourites/favouritesSlice';
import { ThemeModeSelector } from '../../settings/components/ThemeModeSelector';

export function ProfileScreen() {
  const theme = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const fullName = useAppSelector(selectFullName);
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const noteCount = useAppSelector(state => Object.keys(state.notes.byCode).length);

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

      <View style={styles.stats}>
        <View style={styles.stat}>
          <AppIcon name="heart" color={theme.colors.favourite} />
          <AppText variant="title">{favouriteCount}</AppText>
          <AppText variant="caption" tone="muted">Favourites</AppText>
        </View>
        <View style={styles.stat}>
          <AppIcon name="edit-3" color={theme.colors.primary} />
          <AppText variant="title">{noteCount}</AppText>
          <AppText variant="caption" tone="muted">Travel notes</AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Appearance</AppText>
        <ThemeModeSelector />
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
    stats: { flexDirection: 'row', gap: t.spacing.md },
    stat: {
      flex: 1,
      alignItems: 'center',
      gap: t.spacing.xxs,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    section: { gap: t.spacing.sm },
  }),
);
