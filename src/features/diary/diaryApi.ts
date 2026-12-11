import { api } from '../../api/client';
import type { DiaryDay, DiaryEntry, EntryChange, NewEntry } from './types';

export const getDiaryDay = (date: string, signal?: AbortSignal) =>
  api.get<DiaryDay>(`/api/diary?date=${date}`, { signal });

export const addDiaryEntry = (entry: NewEntry) =>
  api.post<DiaryEntry>('/api/diary/entries', entry);

export const updateDiaryEntry = (entryId: number, change: EntryChange) =>
  api.put<DiaryEntry>(`/api/diary/entries/${entryId}`, change);

export const deleteDiaryEntry = (entryId: number) =>
  api.delete<void>(`/api/diary/entries/${entryId}`);
