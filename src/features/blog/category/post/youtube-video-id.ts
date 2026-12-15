const youtubeHosts = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com']);

export const youtubeVideoId = (youtubeUrl: string) => {
  let parsed: URL;
  try {
    parsed = new URL(youtubeUrl);
  } catch {
    return null;
  }

  const hostname = parsed.hostname.replace(/^www\./, '');
  if (hostname === 'youtu.be') {
    const shortId = parsed.pathname.split('/').filter(Boolean)[0];
    return shortId || null;
  }

  if (!youtubeHosts.has(hostname)) return null;

  if (parsed.pathname === '/watch') return parsed.searchParams.get('v') || null;

  const [pathRoot, pathId] = parsed.pathname.split('/').filter(Boolean);
  if ((pathRoot === 'embed' || pathRoot === 'shorts' || pathRoot === 'live') && pathId) return pathId;

  return null;
};
