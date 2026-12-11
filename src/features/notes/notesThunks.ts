import { createAppAsyncThunk } from '../../app/hooks';
import { noteRemoved, noteSaved, selectNote } from './notesSlice';
import { deletePhoto, persistPhoto } from './services/photoService';
import type { DraftPhoto } from './types';

type SaveNoteArgs = {
  code: string;
  text: string;
  photo: DraftPhoto | null;
};

/**
 * Saves a note. A newly picked photo is copied into app storage first; a
 * replaced or removed photo file is deleted afterwards.
 */
export const saveNote = createAppAsyncThunk(
  'notes/save',
  async ({ code, text, photo }: SaveNoteArgs, { getState, dispatch, rejectWithValue }) => {
    const previous = selectNote(getState(), code);
    let fileName: string | null = null;

    try {
      if (photo?.kind === 'new') {
        fileName = await persistPhoto(photo.uri, code);
      } else if (photo?.kind === 'saved') {
        fileName = photo.fileName;
      }
    } catch {
      return rejectWithValue("Couldn't save the photo on this device. Please try again.");
    }

    dispatch(noteSaved({ code, text, photo: fileName }));

    if (previous?.photo && previous.photo !== fileName) {
      await deletePhoto(previous.photo).catch(() => undefined);
    }
  },
);

export const removeNote = createAppAsyncThunk(
  'notes/remove',
  async (code: string, { getState, dispatch }) => {
    const previous = selectNote(getState(), code);
    dispatch(noteRemoved(code));
    await deletePhoto(previous?.photo).catch(() => undefined);
  },
);
