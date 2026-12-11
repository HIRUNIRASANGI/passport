import type { AppStartListening } from '../../app/listeners';
import { favouriteRemoved } from '../favourites/favouritesSlice';
import { deletePhoto } from './services/photoService';

/**
 * When a favourite is removed, notesSlice drops its note. This listener then
 * deletes the photo file, so no orphaned images are left on the device.
 */
export function registerNotesListeners(startListening: AppStartListening) {
  startListening({
    actionCreator: favouriteRemoved,
    effect: async (action, api) => {
      const note = api.getOriginalState().notes.byCode[action.payload];
      await deletePhoto(note?.photo).catch(() => undefined);
    },
  });
}
