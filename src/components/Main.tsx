'use client';

import { useEffect, useState } from 'react';
import AdventCard from './AdventCard';
import axios from 'axios';
import type { CalendarItem } from '@/utils/interfaces';
import { parseCalendarItems } from '@/utils/calendarData';

const Main = ({
  apiEndpoint,
  storageKey,
  cardStorageKey,
}: {
  apiEndpoint: string;
  storageKey: string;
  cardStorageKey: string;
}) => {
  const [items, setItems] = useState<CalendarItem[]>([]);

  useEffect(() => {
    const storedItems = localStorage.getItem(storageKey);
    let cachedItems: CalendarItem[] = [];
    if (storedItems) {
      try {
        const parsed: unknown = JSON.parse(storedItems);
        cachedItems = parseCalendarItems(parsed);
      } catch (error) {
        console.error('Error reading cached calendar items:', error);
      }
    }

    if (cachedItems.length > 0) {
      // Local storage is only available after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(cachedItems);
    } else {
      axios
        .get<unknown>(apiEndpoint)
        .then((response) => {
          const fetchedItems = parseCalendarItems(response.data);
          setItems(fetchedItems);
          if (fetchedItems.length > 0) {
            localStorage.setItem(storageKey, JSON.stringify(fetchedItems));
          }
        })
        .catch((e) => console.error('Error fetching items: ', e));
    }
  }, [apiEndpoint, storageKey]);

  return (
    <main className='flex justify-center items-center min-h-screen bg-red-900 bg-transparent h-full w-full px-4 py-16 sm:p-8 lg:p-12'>
      <section className='grid w-full max-w-7xl grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'>
        {items.map((item, index) => (
          <AdventCard
            key={item.id}
            index={index}
            item={item}
            storageKey={cardStorageKey}
          />
        ))}
      </section>
    </main>
  );
};

export default Main;
