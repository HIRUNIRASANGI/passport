import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { appHydrated } from '../../app/actions';
import type { ThemeMode } from '../../theme';

export type SettingsState = {
  themeMode: ThemeMode;
};

export const initialSettingsState: SettingsState = { themeMode: 'system' };

const THEME_MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

export const isThemeMode = (value: unknown): value is ThemeMode =>
  typeof value === 'string' && (THEME_MODES as string[]).includes(value);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(appHydrated, (state, action) => {
      const mode = (action.payload.settings as Partial<SettingsState> | undefined)
        ?.themeMode;
      if (isThemeMode(mode)) {
        state.themeMode = mode;
      }
    });
  },
  selectors: {
    selectThemeMode: state => state.themeMode,
  },
});

export const { themeModeChanged } = settingsSlice.actions;
export const { selectThemeMode } = settingsSlice.selectors;
export default settingsSlice.reducer;
