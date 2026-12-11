import * as FileSystem from '@dr.pogodin/react-native-fs';
import { Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type CameraOptions,
  type ImageLibraryOptions,
} from 'react-native-image-picker';
import type { PhotoPickResult } from '../types';
import { photoExtension, toPhotoPickResult } from './pickerResult';

const PHOTO_DIR = `${FileSystem.DocumentDirectoryPath}/note-photos`;

const BASE_OPTIONS = {
  mediaType: 'photo',
  quality: 0.8,
  maxWidth: 1600,
  maxHeight: 1600,
} as const;

type CameraPermission = 'granted' | 'denied' | 'blocked';

/**
 * Android needs the CAMERA runtime permission because it is declared in the
 * manifest. iOS asks the user itself when the camera opens, and a denial
 * comes back as errorCode 'permission'.
 */
export async function requestCameraPermission(): Promise<CameraPermission> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }
  const permission = PermissionsAndroid.PERMISSIONS.CAMERA;
  if (await PermissionsAndroid.check(permission)) {
    return 'granted';
  }
  const result = await PermissionsAndroid.request(permission, {
    title: 'Allow camera access',
    message: 'Passport uses the camera to attach a travel photo to your favourite country.',
    buttonPositive: 'Allow',
    buttonNegative: 'Not now',
  });
  if (result === PermissionsAndroid.RESULTS.GRANTED) {
    return 'granted';
  }
  return result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ? 'blocked' : 'denied';
}

export async function takePhoto(): Promise<PhotoPickResult> {
  try {
    const permission = await requestCameraPermission();
    if (permission !== 'granted') {
      return { status: 'permission-denied', source: 'camera', blocked: permission === 'blocked' };
    }
    const options: CameraOptions = { ...BASE_OPTIONS, saveToPhotos: false, cameraType: 'back' };
    return toPhotoPickResult(await launchCamera(options), 'camera');
  } catch (error) {
    return { status: 'error', message: (error as Error)?.message ?? 'Unable to open the camera.' };
  }
}

/**
 * Uses the system photo picker (Android 13+ / iOS 14+), which needs no
 * storage permission. A denial on older systems is still handled.
 */
export async function pickFromGallery(): Promise<PhotoPickResult> {
  try {
    const options: ImageLibraryOptions = { ...BASE_OPTIONS, selectionLimit: 1 };
    return toPhotoPickResult(await launchImageLibrary(options), 'gallery');
  } catch (error) {
    return { status: 'error', message: (error as Error)?.message ?? 'Unable to open your photos.' };
  }
}

export const openAppSettings = (): Promise<void> => Linking.openSettings();

const stripFileScheme = (uri: string): string => decodeURI(uri.replace(/^file:\/\//, ''));

/** Full file:// URI for a stored photo file name. */
export const photoUri = (fileName: string): string => `file://${PHOTO_DIR}/${fileName}`;

/**
 * Copies a picked photo out of the picker's temporary cache (which the OS can
 * clear) into the app's documents folder. Returns the new file name.
 */
export async function persistPhoto(sourceUri: string, code: string): Promise<string> {
  await FileSystem.mkdir(PHOTO_DIR);
  const fileName = `${code.toLowerCase()}-${Date.now()}.${photoExtension(sourceUri)}`;
  await FileSystem.copyFile(stripFileScheme(sourceUri), `${PHOTO_DIR}/${fileName}`);
  return fileName;
}

export async function deletePhoto(fileName: string | null | undefined): Promise<void> {
  if (!fileName || fileName.includes('/')) {
    return; // only ever delete files inside PHOTO_DIR
  }
  const path = `${PHOTO_DIR}/${fileName}`;
  if (await FileSystem.exists(path)) {
    await FileSystem.unlink(path);
  }
}
