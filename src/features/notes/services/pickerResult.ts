import type { ImagePickerResponse } from 'react-native-image-picker';
import type { PhotoPickResult, PhotoSource } from '../types';

/**
 * Maps react-native-image-picker's response to a result the UI can switch on.
 * It has no native imports, so it is unit-tested directly.
 */
export function toPhotoPickResult(
  response: ImagePickerResponse,
  source: PhotoSource,
): PhotoPickResult {
  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  if (response.errorCode === 'permission') {
    // iOS reports a denied camera or photo permission here.
    return { status: 'permission-denied', source, blocked: true };
  }
  if (response.errorCode === 'camera_unavailable') {
    return { status: 'error', message: 'No camera is available on this device.' };
  }
  if (response.errorCode) {
    return {
      status: 'error',
      message: response.errorMessage || 'Something went wrong while getting the photo.',
    };
  }
  const uri = response.assets?.[0]?.uri;
  if (!uri) {
    return { status: 'cancelled' };
  }
  return { status: 'picked', uri };
}

/** A safe file extension for a picked image URI. Defaults to "jpg". */
export function photoExtension(uri: string): string {
  const match = /\.([a-zA-Z0-9]+)(?:\?.*)?$/.exec(uri);
  const ext = match?.[1]?.toLowerCase();
  return ext && ['jpg', 'jpeg', 'png', 'heic', 'webp'].includes(ext) ? ext : 'jpg';
}
