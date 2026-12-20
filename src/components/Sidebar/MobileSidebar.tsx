import { useEffect, useState } from 'react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui';
import { Menu, Sparkles } from 'lucide-react';
import { sidebarItems as items } from './sidebarItems';
import { SidebarItem } from './SidebarItem';
import styles from './Sidebar.module.css';

const MobileSidebar = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 576px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type='button' className={styles.mobileTrigger} aria-label='Open calendar menu'>
          <Menu size={21} aria-hidden='true' />
        </button>
      </SheetTrigger>
      <SheetContent className={styles.mobileSheet} aria-describedby={undefined}>
        <SheetHeader className={styles.mobileHeader}>
          <span className={styles.brandMark}><Sparkles size={20} aria-hidden='true' /></span>
          <SheetTitle className={styles.mobileTitle}>Advent calendar</SheetTitle>
          <span className={styles.mobileSubtitle}>Choose your calendar</span>
        </SheetHeader>
        <nav className={styles.navigation} aria-label='Calendars'>
          {items.map((item) => (
            <SheetClose key={item.href} asChild>
              <SidebarItem {...item} isAlwaysVisible />
            </SheetClose>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export { MobileSidebar };
