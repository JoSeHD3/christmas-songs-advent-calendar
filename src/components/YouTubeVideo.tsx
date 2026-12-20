'use client';

import dynamic from 'next/dynamic';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { getYouTubeVideoId } from '@/utils/youtube';
import styles from './AdventCard.module.css';

const YouTubePlayer = dynamic(() => import('./YouTubePlayer'), {
  ssr: false,
  loading: () => <div className={styles.videoMessage} role='status'>Loading player...</div>,
});

export default function YouTubeVideo({ url, title }: { url: string; title: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [focusOnLoad, setFocusOnLoad] = useState(false);
  const videoId = getYouTubeVideoId(url);

  if (!videoId) {
    return <div className={styles.videoMessage} role='status'>Video unavailable</div>;
  }

  if (isLoaded) return <YouTubePlayer videoId={videoId} title={title} focusOnLoad={focusOnLoad} />;

  return (
    <button
      type='button'
      className={styles.videoPreview}
      onClick={(event) => {
        setFocusOnLoad(event.detail === 0);
        setIsLoaded(true);
      }}
      aria-label={`Play ${title} on YouTube`}
    >
      <span className={styles.playIcon}><Play size={20} fill='currentColor' aria-hidden='true' /></span>
      <span>Play video</span>
      <span className={styles.videoHint}>Loads YouTube</span>
    </button>
  );
}
