import type { CSSProperties } from 'react';

export type PlaybackRate = 1 | 1.5 | 2;

export type TimelineStyle = CSSProperties & {
  '--progress': string;
};
