export function getYouTubeVideoId(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const hostname = url.hostname.toLowerCase();
  let id: string | null = null;
  if (hostname === 'youtu.be') {
    id = url.pathname.split('/')[1] || null;
  } else if (
    ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com',
      'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(hostname)
  ) {
    const parts = url.pathname.split('/');
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else if (['embed', 'shorts', 'live'].includes(parts[1])) id = parts[2] || null;
  }

  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}
