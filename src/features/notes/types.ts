export type TravelNote = {
  text: string;
  /**
   * File name of the photo in the app's documents folder (not a full path):
   * iOS can change the container path after an app update.
   */
  photo: string | null;
  updatedAt: string;
};

/** The photo being edited: one already saved, or a new pick not yet saved. */
export type DraftPhoto =
  | { kind: 'saved'; fileName: string }
  | { kind: 'new'; uri: string };

export type PhotoSource = 'camera' | 'gallery';

export type PhotoPickResult =
  | { status: 'picked'; uri: string }
  | { status: 'cancelled' }
  | { status: 'permission-denied'; source: PhotoSource; blocked: boolean }
  | { status: 'error'; message: string };
