import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';
import type { Item } from '@/utils/interfaces';
import useSidebarStore from '@/utils/sidebarStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';

type SidebarItemProps = Item & Omit<ComponentPropsWithoutRef<typeof Link>, 'href' | 'children'>;

const SidebarItem = forwardRef<HTMLAnchorElement, SidebarItemProps>(
  ({ icon: Icon, href, text, isAlwaysVisible, className, ...restProps }, ref) => {
    const { isExpanded } = useSidebarStore();
    const showText = isExpanded || isAlwaysVisible;
    const isActive = usePathname() === href;

    return (
      <Link
        {...restProps}
        ref={ref}
        href={href}
        aria-label={text}
        aria-current={isActive ? 'page' : undefined}
        title={showText ? undefined : text}
        className={cn(styles.link, !showText && styles.linkCollapsed, isActive && styles.active, className)}
      >
        <Icon size={20} aria-hidden='true' />
        {showText && <span>{text}</span>}
      </Link>
    );
  }
);
SidebarItem.displayName = 'SidebarItem';

export { SidebarItem };
