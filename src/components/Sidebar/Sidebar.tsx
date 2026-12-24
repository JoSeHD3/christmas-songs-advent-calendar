'use client';

import { useEffect } from 'react';
import { CATALOG_STORAGE_KEYS } from '@/utils/storageKeys';
import { DesktopSidebar } from './DekstopSidebar';
import { MobileSidebar } from './MobileSidebar';

const Sidebar = () => {
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.storageArea !== window.localStorage) return;
      const path = window.location.pathname.slice(1);
      if (path !== 'songs' && path !== 'movies' && path !== 'recipes') return;
      if (
        event.key === null ||
        (event.newValue === null &&
          CATALOG_STORAGE_KEYS[path].some((key) => key === event.key))
      ) {
        // Discard in-memory catalog state after another tab clears it.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign('/');
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar />
    </>
  );
};

export { Sidebar };
