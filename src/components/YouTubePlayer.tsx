'use client';

import { useEffect, useRef } from 'react';

export default function YouTubePlayer({
  videoId,
  title,
  focusOnLoad,
}: {
  videoId: string;
  title: string;
  focusOnLoad: boolean;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (focusOnLoad && document.activeElement === document.body) {
      iframe.current?.focus();
    }
  }, [focusOnLoad]);

  return (
    <iframe
      ref={iframe}
      title={`YouTube video: ${title}`}
      src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
      loading='lazy'
      referrerPolicy='strict-origin-when-cross-origin'
      allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      allowFullScreen
    />
  );
}
