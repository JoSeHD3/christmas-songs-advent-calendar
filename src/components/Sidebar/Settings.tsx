import { useState } from 'react';
import { Settings as SettingsIcon, Trash2 } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui';
import {
  clearSavedData,
  RECIPE_STORAGE_KEY,
  type StorageScope,
} from '@/utils/storageKeys';
import styles from './Sidebar.module.css';

const scopes: { scope: StorageScope; label: string }[] = [
  { scope: 'songs', label: 'Songs' },
  { scope: 'movies', label: 'Movies' },
  { scope: 'recipes', label: 'Recipes' },
  { scope: 'all', label: 'All local storage' },
];

const Settings = ({ showText }: { showText: boolean }) => {
  const [selected, setSelected] = useState<StorageScope | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function clearData() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      const clear = () => clearSavedData(localStorage, selected);
      if ((selected === 'recipes' || selected === 'all') && navigator.locks) {
        await navigator.locks.request(RECIPE_STORAGE_KEY, { ifAvailable: true }, (lock) => {
          if (!lock) throw new Error('Recipe data is currently in use. Try again shortly.');
          clear();
        });
      } else {
        clear();
      }
      // Discard in-memory catalog state rather than restoring cleared data.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/');
    } catch (cause) {
      console.error('Error clearing saved data:', cause);
      setError(
        cause instanceof Error && cause.message.startsWith('Recipe data is currently')
          ? cause.message
          : 'Unable to clear saved data. Some data may have been removed; check browser storage and try again.'
      );
      setBusy(false);
    }
  }

  return (
    <Sheet onOpenChange={(open) => {
      if (!open) {
        setSelected(null);
        setError(null);
      }
    }}>
      <SheetTrigger asChild>
        <button
          type='button'
          className={`${styles.link} ${styles.settingsButton}`}
          aria-label='Settings'
          title={showText ? undefined : 'Settings'}
        >
          <SettingsIcon size={20} aria-hidden='true' />
          {showText && <span>Settings</span>}
        </button>
      </SheetTrigger>
      <SheetContent className={styles.settingsSheet}>
        <SheetHeader>
          <SheetTitle className='text-amber-50'>Settings</SheetTitle>
          <SheetDescription className='text-amber-100/80'>
            Clear saved selections and progress from this browser. You will return to the home page.
          </SheetDescription>
        </SheetHeader>
        <div className={styles.settingsContent}>
          <h2 className='text-base font-semibold'>Clear saved data</h2>
          <p className='text-sm text-amber-100/80'>
            Clearing all local storage also removes other data stored by this site. Database records are not affected.
          </p>
          {!selected ? (
            <div className={styles.settingsActions}>
              {scopes.map(({ scope, label }) => (
                <button
                  key={scope}
                  type='button'
                  className={styles.settingsAction}
                  onClick={() => setSelected(scope)}
                >
                  <Trash2 size={17} aria-hidden='true' />
                  Clear {label}
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.settingsConfirm}>
              <p>
                Clear {selected === 'all' ? 'all local storage' : selected}?
                This cannot be undone.
              </p>
              <div className={styles.settingsActions}>
                <button type='button' className={styles.settingsAction} disabled={busy} onClick={() => void clearData()}>
                  {busy ? 'Clearing...' : 'Confirm clear'}
                </button>
                <button type='button' className={styles.settingsAction} disabled={busy} onClick={() => { setSelected(null); setError(null); }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
          {error && <p role='alert' className='text-sm text-amber-200'>{error}</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export { Settings };
