import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import type {
  PostAudioWaveformProps,
  WaveformStyle,
} from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';
import styles from '@/features/blog/category/post/components/post-audio-player/post-audio-player.module.scss';

const seekStepInSeconds = 5;

const toProgress = (time: number, duration: number) =>
  duration > 0 ? `${Math.min(Math.max(time / duration, 0), 1) * 100}%` : '0%';

const keyboardSeekTargets: Record<string, (time: number, duration: number) => number> = {
  ArrowRight: (time) => time + seekStepInSeconds,
  ArrowUp: (time) => time + seekStepInSeconds,
  ArrowLeft: (time) => time - seekStepInSeconds,
  ArrowDown: (time) => time - seekStepInSeconds,
  PageUp: (time, duration) => time + duration / 10,
  PageDown: (time, duration) => time - duration / 10,
  Home: () => 0,
  End: (_time, duration) => duration,
};

export const PostAudioWaveform = ({
  audioRef,
  children,
  currentTime,
  duration,
  isPlaying,
  valueText,
  onSeek,
  onTogglePlayback,
}: PostAudioWaveformProps) => {
  const postAudioWaveformTranslations = useTranslations('Blog');
  const waveformRef = useRef<HTMLDivElement>(null);
  const canSeek = duration > 0;
  const waveformStyle: WaveformStyle = { '--progress': toProgress(currentTime, duration) };

  // `timeupdate` only fires about four times a second, so the fill follows the audio clock frame by frame.
  useEffect(() => {
    if (!isPlaying || !canSeek) return;
    let frameId = 0;
    const paintProgress = () => {
      const audio = audioRef.current;
      const waveform = waveformRef.current;
      if (audio && waveform) waveform.style.setProperty('--progress', toProgress(audio.currentTime, duration));
      frameId = requestAnimationFrame(paintProgress);
    };
    frameId = requestAnimationFrame(paintProgress);
    return () => cancelAnimationFrame(frameId);
  }, [audioRef, canSeek, duration, isPlaying]);

  const seekToPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width <= 0) return;
    onSeek(((event.clientX - bounds.left) / bounds.width) * duration);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canSeek || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    seekToPointer(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) seekToPointer(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) onTogglePlayback();
      return;
    }
    const seekTarget = keyboardSeekTargets[event.key];
    if (!seekTarget || !canSeek) return;
    event.preventDefault();
    onSeek(seekTarget(audioRef.current?.currentTime ?? currentTime, duration));
  };

  return (
    <div
      ref={waveformRef}
      role='slider'
      tabIndex={0}
      className={styles.waveform}
      style={waveformStyle}
      aria-label={postAudioWaveformTranslations('postPage.timeline')}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(Math.min(currentTime, duration))}
      aria-valuetext={valueText}
      aria-busy={!canSeek}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {children}
    </div>
  );
};
