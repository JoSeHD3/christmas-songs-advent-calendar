import type { LucideIcon } from 'lucide-react';

export interface CalendarItem {
  id: number;
  name: string;
  youtube: string;
}

export interface Item {
  icon: LucideIcon;
  href: string;
  text: string;
  isAlwaysVisible?: boolean;
}
