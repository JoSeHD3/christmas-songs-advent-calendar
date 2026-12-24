export const SONGS_STORAGE_KEY = 'songs';
export const SONGS_OPENED_CARDS_KEY = 'openedCards';
export const MOVIES_STORAGE_KEY = 'movies';
export const MOVIES_OPENED_CARDS_KEY = 'openedMovieCards';
export const RECIPE_STORAGE_KEY = 'christmasRecipes';

export const CATALOG_STORAGE_KEYS = {
  songs: [SONGS_STORAGE_KEY, SONGS_OPENED_CARDS_KEY],
  movies: [MOVIES_STORAGE_KEY, MOVIES_OPENED_CARDS_KEY],
  recipes: [RECIPE_STORAGE_KEY],
} as const;

export type StorageScope = keyof typeof CATALOG_STORAGE_KEYS | 'all';

export function clearSavedData(storage: Storage, scope: StorageScope): void {
  if (scope === 'all') {
    storage.clear();
  } else {
    for (const key of CATALOG_STORAGE_KEYS[scope]) storage.removeItem(key);
  }
}
