export const waveformBarCount = 96;

const minBarHeight = 0.15;
const flatBarHeight = 0.4;

// Rounded so the server payload stays small and server and client print the same CSS value.
const roundHeight = (height: number) => Math.round(height * 1000) / 1000;

export const loudnessToBarHeight = (loudness: number) =>
  roundHeight(minBarHeight + (1 - minBarHeight) * Math.min(Math.max(loudness, 0), 1));

export const skeletonBarHeights = Array.from({ length: waveformBarCount }, (_unused, barIndex) =>
  roundHeight(0.3 + 0.45 * Math.abs(Math.sin(barIndex * 0.55) * Math.cos(barIndex * 0.21))),
);

export const flatBarHeights = Array.from({ length: waveformBarCount }, () => flatBarHeight);

// Narrow screens can't fit every bar, so each pair of neighbours merges into its louder bar.
export const pairBarHeights = (barHeights: number[]) =>
  Array.from({ length: Math.ceil(barHeights.length / 2) }, (_unused, pairIndex) =>
    Math.max(barHeights[pairIndex * 2] ?? 0, barHeights[pairIndex * 2 + 1] ?? 0),
  );
