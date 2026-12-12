'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import type {
  PlaybackRate,
  TimelineStyle,
} from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';
import styles from '@/features/blog/category/post/components/post-audio-player/post-audio-player.module.scss';

const playbackRates: PlaybackRate[] = [1, 1.5, 2];

type PostAudioPlayerProps = {
  src: string;
};

const formatAudioTime = (timeInSeconds: number) => {
  if (!Number.isFinite(timeInSeconds) || timeInSeconds < 0) return '0:00';
  const totalSeconds = Math.floor(timeInSeconds);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const formatPlaybackRate = (playbackRate: PlaybackRate) => `${playbackRate}×`;

export const PostAudioPlayer = ({ src }: PostAudioPlayerProps) => {
  const postAudioPlayerTranslations = useTranslations('Blog');
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);

  const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;
  const timelineStyle: TimelineStyle = { '--progress': `${progress}%` };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    void audio.play();
    setIsPlaying(true);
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
    if (!audio || !Number.isFinite(duration) || duration <= 0) return;
    const clampedTime = Math.min(Math.max(nextTime, 0), duration);
    audio.currentTime = clampedTime;
    setCurrentTime(clampedTime);
  };

  return (
    <section className={styles.player} aria-label={postAudioPlayerTranslations('postPage.listen')}>
      <audio
        ref={audioRef}
        src={src}
        preload='metadata'
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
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
          <input
            className={styles.timeline}
            style={timelineStyle}
            type='range'
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            aria-label={postAudioPlayerTranslations('postPage.timeline')}
            onChange={(event) => seekTo(Number(event.currentTarget.value))}
          />
          <p className={styles.times}>
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration)}</span>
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
      <p className={styles.narration}>{postAudioPlayerTranslations('postPage.narratedBy')}</p>
    </section>
  );
};
