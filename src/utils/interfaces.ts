import type { LucideIcon } from 'lucide-react';

export interface CalendarItem {
  id: number;
  name: string;
  youtube: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  url: string;
}

export interface Item {
  icon: LucideIcon;
  href: string;
  text: string;
  isAlwaysVisible?: boolean;
}

export type NavigationItem = Item & {
  description: string;
};
