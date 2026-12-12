import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@/tests/client/test-utils';
import { PostAudioPlayer } from '@/features/blog/category/post/components/post-audio-player/post-audio-player';

const renderPlayer = () => {
  render(<PostAudioPlayer src='https://cdn.sanity.io/files/audio.mp3' />);
  const audio = document.querySelector('audio');
  if (!audio) throw new Error('Audio element was not rendered');
  Object.defineProperty(audio, 'duration', { configurable: true, value: 125 });
  fireEvent.durationChange(audio);
  return audio;
};

describe('post audio player', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('should cycle playback speed through 1×, 1.5×, and 2×', () => {
    // Given
    const audio = renderPlayer();

    // When
    fireEvent.click(screen.getByRole('button', { name: 'Playback speed 1×' }));
    expect(audio.playbackRate).toBe(1.5);
    fireEvent.click(screen.getByRole('button', { name: 'Playback speed 1.5×' }));
    expect(audio.playbackRate).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: 'Playback speed 2×' }));

    // Then
    expect(audio.playbackRate).toBe(1);
    expect(screen.getByRole('button', { name: 'Playback speed 1×' }).textContent).toBe('1×');
    expect(screen.queryByRole('button', { name: /volume/i })).toBeNull();
  });

  it('should seek when the timeline changes', () => {
    // Given
    const audio = renderPlayer();
    const timeline = screen.getByRole('slider', { name: 'Audio timeline' });

    // When
    fireEvent.change(timeline, { target: { value: '30' } });

    // Then
    expect(audio.currentTime).toBe(30);
    expect(screen.getByText('0:30').textContent).toBe('0:30');
    expect(screen.getByText('2:05').textContent).toBe('2:05');
  });
});
