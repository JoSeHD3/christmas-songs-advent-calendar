import type { NavigationItem } from '@/utils/interfaces';
import { Clapperboard, CookingPot, House, Music } from 'lucide-react';

export const navigationItems: NavigationItem[] = [
  {
    icon: House,
    href: '/',
    text: 'Home',
    description: 'Browse all Christmas collections.',
  },
  {
    icon: Music,
    href: '/songs',
    text: 'Songs Calendar',
    description: 'Open a daily selection of Christmas songs.',
  },
  {
    icon: Clapperboard,
    href: '/movies',
    text: 'Movies Calendar',
    description: 'Find a Christmas movie for the season.',
  },
  {
    icon: CookingPot,
    href: '/recipes',
    text: 'Recipes',
    description: 'Reveal twelve festive Polish recipes.',
  },
];
