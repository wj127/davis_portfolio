import { getAudioPeaks } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.peaks';
import { PostAudioWaveformBars } from '@/features/blog/category/post/components/post-audio-player/post-audio-waveform-bars';
import type { PostAudioWaveformPeaksProps } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';

export const PostAudioWaveformPeaks = async ({ src }: PostAudioWaveformPeaksProps) => {
  const audioPeaks = await getAudioPeaks(src);
  if (audioPeaks.status === 'unavailable') return <PostAudioWaveformBars variant='flat' />;
  return <PostAudioWaveformBars variant='peaks' heights={audioPeaks.heights} />;
};
