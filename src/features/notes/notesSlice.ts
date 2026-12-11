import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { appHydrated } from '../../app/actions';
import { favouriteRemoved } from '../favourites/favouritesSlice';
import type { TravelNote } from './types';

export const NOTE_MAX_LENGTH = 280;

export type NotesState = {
  byCode: Record<string, TravelNote>;
};

export const initialNotesState: NotesState = { byCode: {} };

const isTravelNote = (value: unknown): value is TravelNote => {
  const note = value as Partial<TravelNote> | null;
  return (
    !!note &&
    typeof note.text === 'string' &&
    (note.photo === null || typeof note.photo === 'string') &&
    typeof note.updatedAt === 'string'
  );
};

/** Checks data loaded from storage and drops anything malformed. */
export function sanitiseNotes(raw: unknown): NotesState {
  const byCode = (raw as Partial<NotesState> | null)?.byCode;
  if (!byCode || typeof byCode !== 'object') {
    return initialNotesState;
  }
  const clean: Record<string, TravelNote> = {};
  Object.entries(byCode).forEach(([code, note]) => {
    if (isTravelNote(note)) {
      clean[code] = note;
    }
  });
  return { byCode: clean };
}

type NoteSavedPayload = { code: string; text: string; photo: string | null };

const notesSlice = createSlice({
  name: 'notes',
  initialState: initialNotesState,
  reducers: {
    noteSaved: {
      reducer(state, action: PayloadAction<NoteSavedPayload & { updatedAt: string }>) {
        const { code, text, photo, updatedAt } = action.payload;
        state.byCode[code] = {
          text: text.trim().slice(0, NOTE_MAX_LENGTH),
          photo,
          updatedAt,
        };
      },
      prepare: (payload: NoteSavedPayload) => ({
        payload: { ...payload, updatedAt: new Date().toISOString() },
      }),
    },
    noteRemoved(state, action: PayloadAction<string>) {
      delete state.byCode[action.payload];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(appHydrated, (_state, action) =>
        action.payload.notes !== undefined ? sanitiseNotes(action.payload.notes) : undefined,
      )
      // Notes belong to favourites: unfavouriting a country removes its note.
      // The photo file is deleted by a listener (see notesListeners.ts).
      .addCase(favouriteRemoved, (state, action) => {
        delete state.byCode[action.payload];
      });
  },
});

export const { noteSaved, noteRemoved } = notesSlice.actions;
export default notesSlice.reducer;

type StateWithNotes = { notes: NotesState };

export const selectNote = (state: StateWithNotes, code: string): TravelNote | undefined =>
  state.notes.byCode[code];

export const selectHasNote = (state: StateWithNotes, code: string): boolean =>
  code in state.notes.byCode;
