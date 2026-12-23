import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// MARK: - Where the reader is: the last book, { book -> last chapter } and how far down that chapter (0..1)
interface ProgressStore {
  last: string;
  map: Record<string, string>;
  at: Record<string, number>;
  visit: (book: string, chapter: string) => void;
  scrolled: (book: string, at: number) => void;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set) => ({
      last: '',
      map: {},
      at: {},
      visit: (book, chapter) => set((s) => s.map[book] === chapter ? { last: book } : {
        last: book, map: { ...s.map, [book]: chapter }, at: { ...s.at, [book]: 0 },
      }),
      scrolled: (book, at) => set((s) => ({ at: { ...s.at, [book]: at } })),
    }),
    { name: 'mystory_reading_progress' }, // the key stays from the site's old name, so nobody loses their place
  ),
);
