import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import { AppIcon, AppText } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';
import { selectNote } from '../notesSlice';
import { photoUri } from '../services/photoService';

/** Small preview of a note (photo thumbnail + first line) for list cards. */
export function NoteBadge({ code }: { code: string }) {
  const theme = useTheme();
  const styles = useStyles();
  const note = useAppSelector(state => selectNote(state, code));

  if (!note) {
    return null;
  }

  return (
    <View style={styles.badge} testID={`note-badge-${code}`}>
      {note.photo ? (
        <Image
          source={{ uri: photoUri(note.photo) }}
          style={styles.thumb}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <AppIcon name="edit-3" size={theme.sizing.iconSm} color={theme.colors.primary} />
      )}
      <AppText variant="caption" tone="primary" numberOfLines={1} style={styles.text}>
        {note.text || 'Photo attached'}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      marginTop: t.spacing.xs,
      paddingVertical: t.spacing.xxs,
      paddingHorizontal: t.spacing.sm,
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.primaryMuted,
    },
    thumb: { width: 18, height: 18, borderRadius: 9 },
    text: { flexShrink: 1 },
  }),
);
