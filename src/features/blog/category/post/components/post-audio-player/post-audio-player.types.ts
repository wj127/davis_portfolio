import type { CSSProperties, ReactNode, RefObject } from 'react';

export type PlaybackRate = 1 | 1.5 | 2;

export type WaveformStyle = CSSProperties & {
  '--progress': string;
};

export type BarsStyle = CSSProperties & {
  '--bar-count': number;
};

export type AudioPeaks = { status: 'ready'; heights: number[] } | { status: 'unavailable' };

export type PostAudioWaveformBarsProps = { variant: 'skeleton' | 'flat' } | { variant: 'peaks'; heights: number[] };

export type PostAudioWaveformPeaksProps = {
  src: string;
};

export type PostAudioWaveformProps = {
  audioRef: RefObject<HTMLAudioElement>;
  children: ReactNode;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  valueText: string;
  onSeek: (nextTime: number) => void;
  onTogglePlayback: () => void;
};
