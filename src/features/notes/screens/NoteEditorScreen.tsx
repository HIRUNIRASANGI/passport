import { zodResolver } from '@hookform/resolvers/zod';
import {
  usePreventRemove,
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppText,
  Banner,
  Button,
  EmptyState,
  FormScreen,
  IconButton,
  TextField,
} from '../../../components';
import type { CountryStackParamList } from '../../../navigation/types';
import { makeStyles, useTheme } from '../../../theme';
import { NOTE_MAX_LENGTH, selectNote } from '../notesSlice';
import { removeNote, saveNote } from '../notesThunks';
import {
  openAppSettings,
  photoUri,
  pickFromGallery,
  takePhoto,
} from '../services/photoService';
import type { DraftPhoto, PhotoPickResult } from '../types';
import { noteDraftSchema, type NoteDraftValues } from '../validation';

type EditorRoute = RouteProp<CountryStackParamList, 'NoteEditor'>;
type EditorNavigation = NativeStackNavigationProp<CountryStackParamList, 'NoteEditor'>;

const previewUri = (photo: DraftPhoto): string =>
  photo.kind === 'saved' ? photoUri(photo.fileName) : photo.uri;

export function NoteEditorScreen() {
  const theme = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<EditorNavigation>();
  const { params } = useRoute<EditorRoute>();
  const favourite = useAppSelector(state => state.favourites.byCode[params.code]);
  const existing = useAppSelector(state => selectNote(state, params.code));

  const [photo, setPhoto] = useState<DraftPhoto | null>(
    existing?.photo ? { kind: 'saved', fileName: existing.photo } : null,
  );
  const [photoChanged, setPhotoChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { control, handleSubmit, setValue, watch, formState } = useForm<NoteDraftValues>({
    resolver: zodResolver(noteDraftSchema),
    defaultValues: { text: existing?.text ?? '', hasPhoto: !!existing?.photo },
  });
  const text = watch('text');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: existing ? 'Edit note' : 'Add note',
    });
  }, [navigation, existing]);

  // Ask before throwing away unsaved changes.
  const hasUnsavedChanges = (formState.isDirty || photoChanged) && !done;
  usePreventRemove(hasUnsavedChanges, ({ data }) => {
    Alert.alert('Discard changes?', 'Your unsaved note and photo changes will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const updatePhoto = (next: DraftPhoto | null) => {
    setPhoto(next);
    setPhotoChanged(true);
    setValue('hasPhoto', next !== null, { shouldValidate: formState.isSubmitted });
  };

  const handlePickResult = (result: PhotoPickResult) => {
    switch (result.status) {
      case 'picked':
        updatePhoto({ kind: 'new', uri: result.uri });
        return;
      case 'cancelled':
        return;
      case 'permission-denied': {
        const what = result.source === 'camera' ? 'camera' : 'photo library';
        if (result.blocked) {
          Alert.alert(
            `${what === 'camera' ? 'Camera' : 'Photo library'} access is off`,
            `Turn on ${what} access for Passport in Settings to add a photo.`,
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openAppSettings() },
            ],
          );
        } else {
          Alert.alert(
            'Permission needed',
            `Passport needs ${what} access to add a photo. You can still write a note${
              result.source === 'camera' ? ' or choose a photo from your gallery' : ''
            }.`,
          );
        }
        return;
      }
      case 'error':
        Alert.alert("Couldn't get the photo", result.message);
    }
  };

  const onSave = handleSubmit(async values => {
    setError(null);
    setSaving(true);
    try {
      await dispatch(saveNote({ code: params.code, text: values.text, photo })).unwrap();
      setDone(true);
    } catch (e) {
      setError(typeof e === 'string' ? e : "Couldn't save your note. Please try again.");
    } finally {
      setSaving(false);
    }
  });

  const onDelete = () => {
    Alert.alert('Delete note?', 'The note and its photo will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await dispatch(removeNote(params.code));
          setDone(true);
        },
      },
    ]);
  };

  // Leave once `done` has turned off the unsaved-changes guard.
  useEffect(() => {
    if (done) {
      navigation.goBack();
    }
  }, [done, navigation]);

  if (!favourite) {
    return (
      <EmptyState
        icon="heart"
        title="Not a favourite"
        message="Notes and photos can only be added to favourite countries."
        actionLabel="Go back"
        onAction={() => navigation.goBack()}
      />
    );
  }

  return (
    <FormScreen edges={['bottom']}>
      <AppText variant="title">
        {favourite.emoji} {favourite.name}
      </AppText>

      {error ? <Banner tone="error" message={error} /> : null}

      <Controller
        control={control}
        name="text"
        render={({ field, fieldState }) => (
          <TextField
            testID="note-input"
            label="Note"
            placeholder="Places to visit, food to try, a memory…"
            multiline
            maxLength={NOTE_MAX_LENGTH}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            helperText={`${text.length}/${NOTE_MAX_LENGTH}`}
          />
        )}
      />

      <View style={styles.photoSection}>
        <AppText variant="label">Photo</AppText>
        {photo ? (
          <View>
            <Image
              testID="note-photo-preview"
              source={{ uri: previewUri(photo) }}
              style={styles.preview}
              resizeMode="cover"
              accessible
              accessibilityLabel="Selected photo"
              accessibilityIgnoresInvertColors
            />
            <IconButton
              testID="remove-photo-button"
              icon="x"
              accessibilityLabel="Remove photo"
              onPress={() => updatePhoto(null)}
              color={theme.colors.textInverse}
              backgroundColor={theme.colors.overlay}
              style={styles.removePhoto}
            />
          </View>
        ) : (
          <View style={styles.placeholder}>
            <AppText tone="muted">No photo yet</AppText>
          </View>
        )}
        <View style={styles.row}>
          <Button
            testID="take-photo-button"
            title={photo ? 'Retake' : 'Camera'}
            icon="camera"
            variant="secondary"
            onPress={async () => handlePickResult(await takePhoto())}
            style={styles.flex}
          />
          <Button
            testID="pick-photo-button"
            title="Gallery"
            icon="image"
            variant="secondary"
            onPress={async () => handlePickResult(await pickFromGallery())}
            style={styles.flex}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          testID="save-note-button"
          title="Save note"
          icon="check"
          onPress={onSave}
          loading={saving}
        />
        {existing ? (
          <Button
            testID="delete-note-button"
            title="Delete note"
            icon="trash-2"
            variant="danger"
            onPress={onDelete}
          />
        ) : null}
      </View>
    </FormScreen>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    photoSection: { gap: t.spacing.sm },
    preview: {
      width: '100%',
      aspectRatio: 4 / 3,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceMuted,
    },
    removePhoto: { position: 'absolute', top: t.spacing.sm, right: t.spacing.sm },
    placeholder: {
      aspectRatio: 16 / 9,
      borderRadius: t.radius.md,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: t.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    row: { flexDirection: 'row', gap: t.spacing.sm },
    flex: { flex: 1 },
    actions: { gap: t.spacing.sm, marginTop: t.spacing.sm },
  }),
);
