import { appHydrated } from '../../../app/actions';
import { favouriteRemoved } from '../../favourites/favouritesSlice';
import reducer, {
  initialNotesState,
  NOTE_MAX_LENGTH,
  noteRemoved,
  noteSaved,
  sanitiseNotes,
  selectHasNote,
  selectNote,
} from '../notesSlice';
import { photoExtension, toPhotoPickResult } from '../services/pickerResult';
import { formatNoteDate } from '../utils/formatNoteDate';
import { noteDraftSchema } from '../validation';

describe('notesSlice', () => {
  it('saves a trimmed note with a photo file name and timestamp', () => {
    const state = reducer(
      initialNotesState,
      noteSaved({ code: 'LK', text: '  Visit Sigiriya  ', photo: 'lk-1.jpg' }),
    );
    expect(state.byCode.LK).toMatchObject({ text: 'Visit Sigiriya', photo: 'lk-1.jpg' });
    expect(Number.isNaN(Date.parse(state.byCode.LK!.updatedAt))).toBe(false);
  });

  it('caps note text at the maximum length', () => {
    const state = reducer(
      initialNotesState,
      noteSaved({ code: 'LK', text: 'a'.repeat(NOTE_MAX_LENGTH + 50), photo: null }),
    );
    expect(state.byCode.LK!.text).toHaveLength(NOTE_MAX_LENGTH);
  });

  it('edits an existing note in place', () => {
    let state = reducer(initialNotesState, noteSaved({ code: 'LK', text: 'Old', photo: 'a.jpg' }));
    state = reducer(state, noteSaved({ code: 'LK', text: 'New', photo: null }));
    expect(state.byCode.LK).toMatchObject({ text: 'New', photo: null });
  });

  it('removes a note directly', () => {
    let state = reducer(initialNotesState, noteSaved({ code: 'LK', text: 'Hi', photo: null }));
    state = reducer(state, noteRemoved('LK'));
    expect(selectHasNote({ notes: state }, 'LK')).toBe(false);
  });

  it('removes the note when its country is unfavourited', () => {
    let state = reducer(initialNotesState, noteSaved({ code: 'LK', text: 'Hi', photo: null }));
    state = reducer(state, noteSaved({ code: 'JP', text: 'Sushi', photo: null }));
    state = reducer(state, favouriteRemoved('LK'));

    expect(selectNote({ notes: state }, 'LK')).toBeUndefined();
    expect(selectNote({ notes: state }, 'JP')?.text).toBe('Sushi');
  });

  it('restores and sanitises notes on hydrate', () => {
    const state = reducer(
      initialNotesState,
      appHydrated({
        notes: {
          byCode: {
            LK: { text: 'Kept', photo: null, updatedAt: '2026-12-01T00:00:00.000Z' },
            XX: { text: 42 } as never,
          },
        },
      }),
    );
    expect(Object.keys(state.byCode)).toEqual(['LK']);
    expect(sanitiseNotes(undefined)).toEqual(initialNotesState);
  });
});

describe('noteDraftSchema', () => {
  it('needs either text or a photo', () => {
    const result = noteDraftSchema.safeParse({ text: '   ', hasPhoto: false });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Write a note or add a photo before saving');
  });

  it('allows a photo with no text, or text with no photo', () => {
    expect(noteDraftSchema.safeParse({ text: '', hasPhoto: true }).success).toBe(true);
    expect(noteDraftSchema.safeParse({ text: 'Beaches!', hasPhoto: false }).success).toBe(true);
  });

  it('rejects notes over the character limit', () => {
    const result = noteDraftSchema.safeParse({
      text: 'x'.repeat(NOTE_MAX_LENGTH + 1),
      hasPhoto: false,
    });
    expect(result.error?.issues[0]?.message).toBe(`Notes can be up to ${NOTE_MAX_LENGTH} characters`);
  });
});

describe('toPhotoPickResult', () => {
  it('maps a picked asset', () => {
    expect(toPhotoPickResult({ assets: [{ uri: 'file:///tmp/a.jpg' }] }, 'gallery')).toEqual({
      status: 'picked',
      uri: 'file:///tmp/a.jpg',
    });
  });

  it('maps cancellation', () => {
    expect(toPhotoPickResult({ didCancel: true }, 'camera')).toEqual({ status: 'cancelled' });
  });

  it('maps a denied permission so the UI can offer Settings', () => {
    expect(toPhotoPickResult({ errorCode: 'permission' }, 'camera')).toEqual({
      status: 'permission-denied',
      source: 'camera',
      blocked: true,
    });
  });

  it('maps a missing camera and other errors to messages', () => {
    expect(toPhotoPickResult({ errorCode: 'camera_unavailable' }, 'camera')).toEqual({
      status: 'error',
      message: 'No camera is available on this device.',
    });
    expect(toPhotoPickResult({ errorCode: 'others', errorMessage: 'Boom' }, 'gallery')).toEqual({
      status: 'error',
      message: 'Boom',
    });
  });
});

describe('note helpers', () => {
  it('picks a safe file extension', () => {
    expect(photoExtension('file:///tmp/photo.PNG')).toBe('png');
    expect(photoExtension('file:///tmp/photo.jpeg?x=1')).toBe('jpeg');
    expect(photoExtension('file:///tmp/photo.exe')).toBe('jpg');
    expect(photoExtension('content://media/42')).toBe('jpg');
  });

  it('formats note dates', () => {
    expect(formatNoteDate('2026-12-11T10:00:00')).toBe('11 Dec 2026');
    expect(formatNoteDate('not a date')).toBe('');
  });
});
