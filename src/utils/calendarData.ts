import type { CalendarItem } from './interfaces';

function isCalendarItem(value: unknown): value is CalendarItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    'name' in value &&
    typeof value.name === 'string' &&
    'youtube' in value &&
    typeof value.youtube === 'string'
  );
}

export function parseCalendarItems(value: unknown): CalendarItem[] {
  if (!Array.isArray(value) || !value.every(isCalendarItem)) {
    throw new Error('Invalid calendar items.');
  }
  return value;
}

export function parseOpenedCards(value: unknown): number[] {
  if (
    !Array.isArray(value) ||
    !value.every((item: unknown): item is number => typeof item === 'number' && Number.isInteger(item))
  ) {
    throw new Error('Invalid opened cards.');
  }
  return value;
}

export function getOpenedCards(storageKey: string): number[] {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return [];

  try {
    const parsed: unknown = JSON.parse(stored);
    return parseOpenedCards(parsed);
  } catch (error) {
    console.error('Error reading opened cards:', error);
    return [];
  }
}
