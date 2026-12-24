import useSidebarStore from '@/utils/sidebarStore';
import { navigationItems as items } from '@/utils/navigationItems';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { SidebarItem } from './SidebarItem';
import { Settings } from './Settings';
import styles from './Sidebar.module.css';

const DesktopSidebar = () => {
  const { isExpanded, toggleSidebar } = useSidebarStore();

  return (
    <aside className={`${styles.desktop} ${isExpanded ? styles.expanded : ''}`}>
      <div className={styles.sidebarInner}>
        <div className={styles.brand}>
          <span className={styles.brandMark}><Sparkles size={20} aria-hidden='true' /></span>
          {isExpanded && <span className={styles.brandName}>Advent calendar</span>}
        </div>
        <button
          type='button'
          className={styles.toggle}
          onClick={toggleSidebar}
          aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={isExpanded}
          aria-controls='desktop-calendar-navigation'
        >
          {isExpanded ? <ChevronLeft size={18} aria-hidden='true' /> : <ChevronRight size={18} aria-hidden='true' />}
          {isExpanded && <span>Collapse</span>}
        </button>
        <nav id='desktop-calendar-navigation' className={styles.navigation} aria-label='Main navigation'>
          {items.map((item) => <SidebarItem key={item.href} {...item} />)}
        </nav>
        <Settings showText={isExpanded} />
      </div>
    </aside>
  );
};

export { DesktopSidebar };
