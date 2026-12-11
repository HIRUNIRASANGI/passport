import React from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon, AppText, Button } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import { removeNote } from '../notesThunks';
import { selectNote } from '../notesSlice';
import { photoUri } from '../services/photoService';
import { formatNoteDate } from '../utils/formatNoteDate';

type NoteSectionProps = {
  code: string;
  countryName: string;
  onEdit: () => void;
};

/** Details-screen card that shows, adds, edits or removes the note and photo. */
export function NoteSection({ code, countryName, onEdit }: NoteSectionProps) {
  const theme = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state => selectIsFavourite(state, code));
  const note = useAppSelector(state => selectNote(state, code));

  const confirmRemove = () => {
    Alert.alert('Remove note?', `Your note and photo for ${countryName} will be deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => dispatch(removeNote(code)) },
    ]);
  };

  if (!isFavourite) {
    return (
      <View style={[styles.card, styles.muted]} testID="note-locked">
        <AppIcon name="lock" color={theme.colors.textMuted} />
        <AppText tone="muted" style={styles.flex}>
          Save {countryName} to favourites to add a personal note and photo.
        </AppText>
      </View>
    );
  }

  if (!note) {
    return (
      <View style={[styles.card, styles.dashed]} testID="note-empty">
        <View style={styles.row}>
          <AppIcon name="edit-3" color={theme.colors.primary} />
          <AppText variant="heading">Your travel note</AppText>
        </View>
        <AppText tone="muted">
          Add a short note and a photo, e.g. places to visit or a memory from your trip.
        </AppText>
        <Button
          testID="add-note-button"
          title="Add note & photo"
          icon="plus"
          variant="secondary"
          onPress={onEdit}
        />
      </View>
    );
  }

  return (
    <View style={styles.card} testID="note-card">
      <View style={styles.row}>
        <AppIcon name="edit-3" color={theme.colors.primary} />
        <AppText variant="heading" style={styles.flex}>
          Your travel note
        </AppText>
        <AppText variant="caption" tone="muted">
          {formatNoteDate(note.updatedAt)}
        </AppText>
      </View>
      {note.photo ? (
        <Image
          testID="note-photo"
          source={{ uri: photoUri(note.photo) }}
          style={styles.photo}
          resizeMode="cover"
          accessible
          accessibilityLabel={`Your photo for ${countryName}`}
          accessibilityIgnoresInvertColors
        />
      ) : null}
      {note.text ? (
        <AppText testID="note-text">{note.text}</AppText>
      ) : null}
      <View style={styles.actions}>
        <Button
          testID="edit-note-button"
          title="Edit"
          icon="edit-2"
          variant="secondary"
          onPress={onEdit}
          style={styles.flex}
        />
        <Button
          testID="remove-note-button"
          title="Remove"
          icon="trash-2"
          variant="danger"
          onPress={confirmRemove}
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    card: {
      gap: t.spacing.md,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    muted: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: t.colors.surfaceMuted,
    },
    dashed: { borderStyle: 'dashed', borderWidth: 1.5, borderColor: t.colors.primary },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    flex: { flex: 1 },
    photo: {
      width: '100%',
      aspectRatio: 4 / 3,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceMuted,
    },
    actions: { flexDirection: 'row', gap: t.spacing.sm },
  }),
);
