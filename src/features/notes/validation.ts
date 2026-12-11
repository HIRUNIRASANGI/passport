import { z } from 'zod';
import { NOTE_MAX_LENGTH } from './notesSlice';

export const noteDraftSchema = z
  .object({
    text: z
      .string()
      .trim()
      .max(NOTE_MAX_LENGTH, `Notes can be up to ${NOTE_MAX_LENGTH} characters`),
    hasPhoto: z.boolean(),
  })
  .refine(draft => draft.text.length > 0 || draft.hasPhoto, {
    path: ['text'],
    message: 'Write a note or add a photo before saving',
  });

export type NoteDraftValues = z.infer<typeof noteDraftSchema>;
