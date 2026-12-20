'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LockKeyhole, RotateCcw, Sparkles } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import type { CalendarItem } from '@/utils/interfaces';
import { getOpenedCards } from '@/utils/calendarData';
import YouTubeVideo from './YouTubeVideo';
import styles from './AdventCard.module.css';

const AdventCard = ({
  index,
  item,
  storageKey,
}: {
  index: number;
  item: CalendarItem;
  storageKey: string;
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const focusAfterFlip = useRef<'front' | 'back' | null>(null);

  const today = new Date();
  const currentDay = today.getMonth() === 11 ? today.getDate() : 0;
  const isUnlocked = index + 1 <= currentDay;
  const showBack = isRevealed && isUnlocked;

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!isUnlocked) {
      toast({
        variant: 'destructive',
        title: 'This card is not unlocked yet!',
        description: 'Try to unlock it when the day comes',
      });
      return;
    }

    if (!isOpened) {
      const openedCards = getOpenedCards(storageKey);
      localStorage.setItem(storageKey, JSON.stringify([...openedCards, index + 1]));
      setIsOpened(true);
    }
    if (event.detail === 0) focusAfterFlip.current = 'back';
    setIsRevealed(true);
  };

  const handleClose = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) focusAfterFlip.current = 'front';
    setIsRevealed(false);
  };

  useEffect(() => {
    const openedCards = getOpenedCards(storageKey);
    if (openedCards.includes(index + 1)) {
      // Restore browser-only state after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsOpened(true);
      setIsRevealed(true);
    }
  }, [index, storageKey]);

  useEffect(() => {
    if (focusAfterFlip.current === 'back' && showBack) {
      backButton.current?.focus();
      focusAfterFlip.current = null;
    } else if (focusAfterFlip.current === 'front' && !showBack) {
      frontButton.current?.focus();
      focusAfterFlip.current = null;
    }
  }, [showBack]);

  return (
    <article className={styles.card}>
      <div className={`${styles.inner} ${showBack ? styles.revealed : ''}`}>
        <button
          ref={frontButton}
          type='button'
          className={`${styles.face} ${styles.front}`}
          onClick={handleOpen}
          aria-label={isUnlocked ? `Open day ${index + 1}` : `Day ${index + 1}, locked`}
          aria-hidden={showBack}
          inert={showBack}
        >
          <span className={styles.frontTop}>
            <span>December</span>
            <Sparkles size={17} aria-hidden='true' />
          </span>
          <span className={styles.dayNumber}>{String(index + 1).padStart(2, '0')}</span>
          <span className={styles.frontBottom}>
            <span>{isUnlocked ? (isOpened ? 'Open again' : 'Open your surprise') : `Opens December ${index + 1}`}</span>
            {isUnlocked ? <ArrowUpRight size={17} aria-hidden='true' /> : <LockKeyhole size={15} aria-hidden='true' />}
          </span>
        </button>

        <div
          className={`${styles.face} ${styles.back}`}
          aria-hidden={!showBack}
          inert={!showBack}
        >
          <div className={styles.backTop}>
            <span>Day {String(index + 1).padStart(2, '0')}</span>
            <button
              ref={backButton}
              type='button'
              className={styles.flipBack}
              onClick={handleClose}
              aria-label={`Turn day ${index + 1} card back`}
            >
              <RotateCcw size={16} aria-hidden='true' />
              <span>Turn back</span>
            </button>
          </div>
          <p className={styles.title}>{item.name}</p>
          {showBack && item.youtube && (
            <div className={styles.video}>
              <YouTubeVideo url={item.youtube} title={item.name} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default AdventCard;
