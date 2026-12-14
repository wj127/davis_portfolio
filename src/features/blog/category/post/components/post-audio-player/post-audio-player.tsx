'use client';

import { type ReactNode, type SyntheticEvent, useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import { PostAudioWaveform } from '@/features/blog/category/post/components/post-audio-player/post-audio-waveform';
import type { PlaybackRate } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';
import styles from '@/features/blog/category/post/components/post-audio-player/post-audio-player.module.scss';

const playbackRates: PlaybackRate[] = [1, 1.5, 2];

type PostAudioPlayerProps = {
  src: string;
  // The waveform bars, rendered on the server and streamed in.
  children: ReactNode;
};

const formatAudioTime = (timeInSeconds: number) => {
  if (!Number.isFinite(timeInSeconds) || timeInSeconds < 0) return '0:00';
  const totalSeconds = Math.floor(timeInSeconds);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const formatPlaybackRate = (playbackRate: PlaybackRate) => `${playbackRate}×`;

const readDuration = (audio: HTMLAudioElement) =>
  Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;

export const PostAudioPlayer = ({ src, children }: PostAudioPlayerProps) => {
  const postAudioPlayerTranslations = useTranslations('Blog');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const canSeek = duration > 0;

  // The browser can load the metadata before React hydrates, so its `durationchange` is never heard.
  const attachAudio = useCallback((audio: HTMLAudioElement | null) => {
    audioRef.current = audio;
    if (!audio) return;
    setDuration(readDuration(audio));
    setCurrentTime(audio.currentTime);
    setIsPlaying(!audio.paused);
  }, []);

  const syncDuration = (event: SyntheticEvent<HTMLAudioElement>) => setDuration(readDuration(event.currentTarget));

  const finishPlayback = (event: SyntheticEvent<HTMLAudioElement>) => {
    const audio = event.currentTarget;
    const endTime = readDuration(audio) || audio.currentTime;
    setDuration(endTime);
    setCurrentTime(endTime);
    setIsPlaying(false);
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.play().catch(() => setIsPlaying(false));
  };

  const cyclePlaybackRate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const currentRateIndex = playbackRates.indexOf(playbackRate);
    const nextRate = playbackRates[(currentRateIndex + 1) % playbackRates.length] ?? playbackRates[0];
    audio.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  };

  const seekTo = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio || !canSeek) return;
    const clampedTime = Math.min(Math.max(nextTime, 0), duration);
    audio.currentTime = clampedTime;
    setCurrentTime(clampedTime);
  };

  return (
    <section className={styles.player} aria-label={postAudioPlayerTranslations('postPage.listen')}>
      <audio
        ref={attachAudio}
        src={src}
        preload='metadata'
        onLoadedMetadata={syncDuration}
        onDurationChange={syncDuration}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={finishPlayback}
        onPlay={() => setIsPlaying(true)}
        onPause={(event) => {
          setIsPlaying(false);
          setCurrentTime(event.currentTarget.currentTime);
        }}
      />
      <div className={styles.heading}>
        <CategoryIcon src={categoryIconSources.headphones} size={18} />
        <p>{postAudioPlayerTranslations('postPage.listen')}</p>
      </div>
      <div className={styles.playback}>
        <button
          type='button'
          className={styles.play}
          onClick={togglePlayback}
          aria-label={postAudioPlayerTranslations(isPlaying ? 'postPage.pause' : 'postPage.play')}
        >
          {isPlaying ? (
            <svg width='20' height='20' viewBox='0 0 20 20' aria-hidden='true'>
              <path d='M6 4h3v12H6V4zm5 0h3v12h-3V4z' fill='currentColor' />
            </svg>
          ) : (
            <svg width='20' height='20' viewBox='0 0 20 20' aria-hidden='true'>
              <path d='M7 4.5v11l9-5.5-9-5.5z' fill='currentColor' />
            </svg>
          )}
        </button>
        <div className={styles.progress}>
          <PostAudioWaveform
            audioRef={audioRef}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            valueText={
              canSeek
                ? postAudioPlayerTranslations('postPage.timelineValue', {
                    current: formatAudioTime(currentTime),
                    total: formatAudioTime(duration),
                  })
                : postAudioPlayerTranslations('postPage.loadingAudio')
            }
            onSeek={seekTo}
            onTogglePlayback={togglePlayback}
          >
            {children}
          </PostAudioWaveform>
          <p className={styles.times} aria-hidden={!canSeek}>
            {canSeek ? (
              <>
                <span>{formatAudioTime(currentTime)}</span>
                <span>{formatAudioTime(duration)}</span>
              </>
            ) : (
              <>
                <span className={styles.timeSkeleton} />
                <span className={styles.timeSkeleton} />
              </>
            )}
          </p>
        </div>
        <button
          type='button'
          className={styles.rate}
          onClick={cyclePlaybackRate}
          aria-label={postAudioPlayerTranslations('postPage.playbackRate', { rate: formatPlaybackRate(playbackRate) })}
        >
          {formatPlaybackRate(playbackRate)}
        </button>
      </div>
      <p className={styles.narration}>{postAudioPlayerTranslations('postPage.narratedBy')} ✨</p>
    </section>
  );
};
