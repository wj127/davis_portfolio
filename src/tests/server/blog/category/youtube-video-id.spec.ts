import { describe, expect, it } from 'vitest';
import { youtubeVideoId } from '@/features/blog/category/post/youtube-video-id';

describe('youtubeVideoId', () => {
  it('should read an id from a watch url, a short url, and an embed url', () => {
    expect(youtubeVideoId('https://www.youtube.com/watch?v=abc123xyz89')).toBe('abc123xyz89');
    expect(youtubeVideoId('https://youtu.be/abc123xyz89')).toBe('abc123xyz89');
    expect(youtubeVideoId('https://www.youtube.com/embed/abc123xyz89')).toBe('abc123xyz89');
  });

  it('should return null when the url is not a YouTube video', () => {
    expect(youtubeVideoId('https://example.com/watch?v=abc123xyz89')).toBeNull();
    expect(youtubeVideoId('not a url')).toBeNull();
  });
});
