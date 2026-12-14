import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@/tests/client/test-utils';
import { PostAudioPlayer } from '@/features/blog/category/post/components/post-audio-player/post-audio-player';
import { PostAudioWaveformBars } from '@/features/blog/category/post/components/post-audio-player/post-audio-waveform-bars';
import type { PostAudioWaveformBarsProps } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';

const audioSrc = 'https://cdn.sanity.io/files/audio.mp3';
const skeletonBars: PostAudioWaveformBarsProps = { variant: 'skeleton' };

const getAudio = () => {
  const audio = document.querySelector('audio');
  if (!audio) throw new Error('Audio element was not rendered');
  return audio;
};

const renderPlayer = (bars: PostAudioWaveformBarsProps = skeletonBars) => {
  render(
    <PostAudioPlayer src={audioSrc}>
      <PostAudioWaveformBars {...bars} />
    </PostAudioPlayer>,
  );
  return getAudio();
};

const renderLoadedPlayer = (bars?: PostAudioWaveformBarsProps) => {
  const audio = renderPlayer(bars);
  Object.defineProperty(audio, 'duration', { configurable: true, value: 125 });
  fireEvent.durationChange(audio);
  return audio;
};

const setPaused = (audio: HTMLMediaElement, paused: boolean) =>
  Object.defineProperty(audio, 'paused', { configurable: true, value: paused });

const getTimeline = () => screen.getByRole('slider', { name: 'Audio timeline' });

const getBarLayout = (variant: PostAudioWaveformBarsProps['variant'], barCount: number) =>
  document.querySelector(`[data-waveform="${variant}"] > [data-bar-count="${barCount}"]`);

const getBarHeights = (variant: PostAudioWaveformBarsProps['variant'], barCount: number) =>
  Array.from(
    getBarLayout(variant, barCount)?.querySelectorAll<HTMLElement>(':scope > span:first-child > span') ?? [],
    (bar) => bar.style.height,
  );

describe('post audio player', () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function play(this: HTMLMediaElement) {
      setPaused(this, false);
      fireEvent.play(this);
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function pause(this: HTMLMediaElement) {
      setPaused(this, true);
      fireEvent.pause(this);
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('should cycle playback speed through 1×, 1.5×, and 2×', () => {
    // Given
    const audio = renderLoadedPlayer();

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

  it('should fill the timeline completely when the audio ends', () => {
    // Given
    const audio = renderLoadedPlayer();
    fireEvent.click(screen.getByRole('button', { name: 'Play audio' }));
    audio.currentTime = 124.8;
    fireEvent.timeUpdate(audio);

    // When
    audio.currentTime = 125;
    fireEvent.ended(audio);

    // Then
    const timeline = getTimeline();
    expect(timeline.style.getPropertyValue('--progress')).toBe('100%');
    expect(timeline.getAttribute('aria-valuenow')).toBe('125');
    expect(timeline.getAttribute('aria-valuetext')).toBe('2:05 of 2:05');
    expect(screen.getByRole('button', { name: 'Play audio' })).toBeTruthy();
  });

  it('should read the duration when the metadata loaded before the player mounted', () => {
    // Given
    vi.spyOn(HTMLMediaElement.prototype, 'duration', 'get').mockReturnValue(125);

    // When
    renderPlayer();

    // Then
    expect(getTimeline().getAttribute('aria-valuemax')).toBe('125');
    expect(screen.getByText('2:05').textContent).toBe('2:05');
  });

  it('should show a loading state until the audio metadata is ready', () => {
    // Given
    renderPlayer();

    // Then
    const timeline = getTimeline();
    expect(timeline.getAttribute('aria-valuetext')).toBe('Loading audio');
    expect(timeline.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText('0:00')).toBeNull();
    expect(document.querySelector('[data-waveform="skeleton"]')).not.toBeNull();
  });

  it('should expose the waveform as a focusable slider with its position', () => {
    // Given
    const audio = renderLoadedPlayer();

    // When
    audio.currentTime = 30;
    fireEvent.timeUpdate(audio);

    // Then
    const timeline = getTimeline();
    expect(timeline.tabIndex).toBe(0);
    expect(timeline.getAttribute('aria-valuemin')).toBe('0');
    expect(timeline.getAttribute('aria-valuemax')).toBe('125');
    expect(timeline.getAttribute('aria-valuenow')).toBe('30');
    expect(timeline.getAttribute('aria-valuetext')).toBe('0:30 of 2:05');
    expect(timeline.getAttribute('aria-busy')).toBe('false');
  });

  it('should seek with the arrow, Home, and End keys', () => {
    // Given
    const audio = renderLoadedPlayer();
    const timeline = getTimeline();

    // When
    fireEvent.keyDown(timeline, { key: 'ArrowRight' });
    fireEvent.keyDown(timeline, { key: 'ArrowRight' });
    expect(audio.currentTime).toBe(10);
    fireEvent.keyDown(timeline, { key: 'ArrowLeft' });
    expect(audio.currentTime).toBe(5);
    fireEvent.keyDown(timeline, { key: 'End' });
    expect(audio.currentTime).toBe(125);
    fireEvent.keyDown(timeline, { key: 'Home' });

    // Then
    expect(audio.currentTime).toBe(0);
    expect(timeline.getAttribute('aria-valuetext')).toBe('0:00 of 2:05');
  });

  it('should toggle playback with Space and Enter on the waveform', () => {
    // Given
    renderLoadedPlayer();
    const timeline = getTimeline();

    // When
    fireEvent.keyDown(timeline, { key: ' ' });
    expect(screen.getByRole('button', { name: 'Pause audio' })).toBeTruthy();
    fireEvent.keyDown(timeline, { key: 'Enter' });

    // Then
    expect(screen.getByRole('button', { name: 'Play audio' })).toBeTruthy();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
  });

  it('should seek to where the waveform is clicked and follow a drag', () => {
    // Given
    const audio = renderLoadedPlayer();
    const timeline = getTimeline();
    vi.spyOn(timeline, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 100, y: 0, width: 200, height: 16 }),
    );
    timeline.setPointerCapture = vi.fn();
    timeline.hasPointerCapture = vi.fn(() => true);

    // When
    fireEvent.pointerDown(timeline, { button: 0, pointerId: 1, clientX: 150 });
    expect(audio.currentTime).toBe(31.25);
    fireEvent.pointerMove(timeline, { pointerId: 1, clientX: 250 });

    // Then
    expect(audio.currentTime).toBe(93.75);
    expect(timeline.getAttribute('aria-valuetext')).toBe('1:33 of 2:05');
  });

  it('should draw the decoded peaks with a played layer for the fill', () => {
    // Given
    renderLoadedPlayer({ variant: 'peaks', heights: [0.2, 1, 0.5, 0.4] });

    // Then
    expect(getBarLayout('peaks', 4)?.children).toHaveLength(2);
    expect(getBarHeights('peaks', 4)).toEqual(['20%', '100%', '50%', '40%']);
  });

  it('should merge neighbouring bars into their louder one for narrow screens', () => {
    // Given
    renderLoadedPlayer({ variant: 'peaks', heights: [0.2, 1, 0.5, 0.4, 0.3] });

    // Then
    expect(getBarHeights('peaks', 3)).toEqual(['100%', '50%', '30%']);
  });

  it('should fall back to 96 flat bars, or 48 on narrow screens, when the peaks are unavailable', () => {
    // Given
    renderLoadedPlayer({ variant: 'flat' });

    // Then
    const fullBarHeights = getBarHeights('flat', 96);
    const compactBarHeights = getBarHeights('flat', 48);
    expect(fullBarHeights).toHaveLength(96);
    expect(compactBarHeights).toHaveLength(48);
    expect(new Set([...fullBarHeights, ...compactBarHeights])).toEqual(new Set(['40%']));
  });

  it('should show 96 skeleton bars without a played layer while the peaks load', () => {
    // Given
    renderPlayer();

    // Then
    expect(getBarHeights('skeleton', 96)).toHaveLength(96);
    expect(getBarHeights('skeleton', 48)).toHaveLength(48);
    expect(getBarLayout('skeleton', 96)?.children).toHaveLength(1);
  });
});
