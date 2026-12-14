import { decoder as openMp3Decoder } from '@audio/decode-mp3';
import { cacheLife } from 'next/cache';
import {
  loudnessToBarHeight,
  waveformBarCount,
} from '@/features/blog/category/post/components/post-audio-player/post-audio-player.bars';
import type { AudioPeaks } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.types';

const samplesPerWindow = 512;
const fetchTimeoutInMs = 20_000;

const loudestSample = (channels: Float32Array[], start: number, end: number) => {
  let loudest = 0;
  channels.forEach((channel) => {
    for (let sampleIndex = start; sampleIndex < end; sampleIndex += 1) {
      loudest = Math.max(loudest, Math.abs(channel[sampleIndex] ?? 0));
    }
  });
  return loudest;
};

// The decoder finds false frames in other formats (M4A, OGG…) and draws noise, so only MP3s reach it:
// they open with an ID3 tag or an MPEG frame sync.
const isMp3 = (header: Uint8Array) => {
  const [first = 0, second = 0, third = 0] = header;
  const hasId3Tag = first === 0x49 && second === 0x44 && third === 0x33;
  const hasFrameSync = first === 0xff && (second & 0xe0) === 0xe0;
  return hasId3Tag || hasFrameSync;
};

// Decodes chunk by chunk as the file downloads, so a long narration never sits in memory as raw samples.
const collectWindowPeaks = async (audioStream: ReadableStream<Uint8Array>) => {
  const reader = audioStream.getReader();
  const firstChunk = await reader.read();
  if (firstChunk.done || !isMp3(firstChunk.value)) {
    await reader.cancel();
    throw new Error('Audio is not an MP3');
  }
  const mp3Decoder = await openMp3Decoder();
  const windowPeaks: number[] = [];
  try {
    for (let chunk: ReadableStreamReadResult<Uint8Array> = firstChunk; !chunk.done; chunk = await reader.read()) {
      const { channelData } = mp3Decoder.decode(chunk.value);
      const sampleCount = channelData[0]?.length ?? 0;
      for (let windowStart = 0; windowStart < sampleCount; windowStart += samplesPerWindow) {
        windowPeaks.push(
          loudestSample(channelData, windowStart, Math.min(windowStart + samplesPerWindow, sampleCount)),
        );
      }
    }
  } finally {
    mp3Decoder.free();
    reader.releaseLock();
  }
  return windowPeaks;
};

const toBarHeights = (windowPeaks: number[]) => {
  const loudestPeak = windowPeaks.reduce((loudest, windowPeak) => Math.max(loudest, windowPeak), 0);
  return Array.from({ length: waveformBarCount }, (_unused, barIndex) => {
    const start = Math.floor((barIndex * windowPeaks.length) / waveformBarCount);
    const end = Math.max(start + 1, Math.floor(((barIndex + 1) * windowPeaks.length) / waveformBarCount));
    const loudest = windowPeaks.slice(start, end).reduce((barPeak, windowPeak) => Math.max(barPeak, windowPeak), 0);
    return loudnessToBarHeight(loudestPeak > 0 ? loudest / loudestPeak : 0);
  });
};

export const getAudioPeaks = async (src: string) => {
  'use cache';
  try {
    // `no-store` keeps the audio bytes out of the fetch cache; only the bar heights are cached.
    const response = await fetch(src, { cache: 'no-store', signal: AbortSignal.timeout(fetchTimeoutInMs) });
    if (!response.ok || !response.body) throw new Error(`Audio request failed with status ${response.status}`);
    const windowPeaks = await collectWindowPeaks(response.body);
    if (windowPeaks.length === 0) throw new Error('Audio decoded to no samples');
    // Sanity file URLs include a hash of the file, so a URL's peaks never change.
    cacheLife('max');
    return { status: 'ready', heights: toBarHeights(windowPeaks) } satisfies AudioPeaks;
  } catch {
    // Retry soon, in case the failure was the network rather than the file.
    cacheLife('minutes');
    return { status: 'unavailable' } satisfies AudioPeaks;
  }
};
