import {
  flatBarHeights,
  pairBarHeights,
  skeletonBarHeights,
} from '@/features/blog/category/post/components/post-audio-player/post-audio-player.bars';
import type {
  BarsStyle,
  PostAudioWaveformBarsProps,
} from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';
import styles from '@/features/blog/category/post/components/post-audio-player/post-audio-player.module.scss';

const variantHeights = {
  skeleton: skeletonBarHeights,
  flat: flatBarHeights,
};

const renderBarLayers = (barHeights: number[], layoutClassName: string, isSkeleton: boolean) => {
  const barsStyle: BarsStyle = { '--bar-count': barHeights.length };
  const bars = barHeights.map((barHeight, barIndex) => (
    <span key={barIndex} className={styles.bar} style={{ height: `${barHeight * 100}%` }} />
  ));

  return (
    <span className={layoutClassName} style={barsStyle} data-bar-count={barHeights.length}>
      <span className={styles.barLayer} aria-hidden='true'>
        {bars}
      </span>
      {!isSkeleton && (
        <span className={`${styles.barLayer} ${styles.playedBars}`} aria-hidden='true'>
          {bars}
        </span>
      )}
    </span>
  );
};

export const PostAudioWaveformBars = (props: PostAudioWaveformBarsProps) => {
  const barHeights = props.variant === 'peaks' ? props.heights : variantHeights[props.variant];
  const isSkeleton = props.variant === 'skeleton';

  return (
    <span className={`${styles.bars} ${isSkeleton ? styles.skeletonBars : ''}`} data-waveform={props.variant}>
      {renderBarLayers(barHeights, styles.fullBars, isSkeleton)}
      {renderBarLayers(pairBarHeights(barHeights), styles.compactBars, isSkeleton)}
    </span>
  );
};
