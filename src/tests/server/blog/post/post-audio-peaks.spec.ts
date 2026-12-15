import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheLife } from 'next/cache';
import { decoder } from '@audio/decode-mp3';
import { getAudioPeaks } from '@/features/blog/category/post/components/post-audio-player/post-audio-player.peaks';

vi.mock('next/cache');
vi.mock('@audio/decode-mp3', () => ({ decoder: vi.fn() }));

const audioSrc = 'https://cdn.sanity.io/files/db3qh9tf/production/narration.mp3';

const id3Header = [0x49, 0x44, 0x33];
const oggHeader = [0x4f, 0x67, 0x67, 0x53];

const audioResponse = (chunkCount: number, header = id3Header) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        Array.from({ length: chunkCount }, () => controller.enqueue(new Uint8Array(header)));
        controller.close();
      },
    }),
  );

const decodeTo = (samplesPerChunk: (chunkIndex: number) => Float32Array) => {
  let chunkIndex = 0;
  const free = vi.fn();
  vi.mocked(decoder).mockResolvedValue({
    decode: () => {
      const samples = samplesPerChunk(chunkIndex);
      chunkIndex += 1;
      return { channelData: [samples], sampleRate: 44100 };
    },
    free,
  });
  return free;
};

describe('audio peaks', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should turn the decoded audio into 96 bar heights scaled to the loudest moment', async () => {
    // Given
    vi.mocked(fetch).mockResolvedValue(audioResponse(96));
    const free = decodeTo((chunkIndex) => new Float32Array(512).fill(chunkIndex === 48 ? -0.8 : 0.4));

    // When
    const audioPeaks = await getAudioPeaks(audioSrc);

    // Then
    expect(audioPeaks.status).toBe('ready');
    const heights = audioPeaks.status === 'ready' ? audioPeaks.heights : [];
    expect(heights).toHaveLength(96);
    expect(heights[48]).toBe(1);
    expect(heights[0]).toBe(0.575);
    expect(free).toHaveBeenCalledTimes(1);
    expect(cacheLife).toHaveBeenCalledWith('max');
  });

  it('should fall back when the audio request fails, and retry soon', async () => {
    // Given
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));

    // When
    const audioPeaks = await getAudioPeaks(audioSrc);

    // Then
    expect(audioPeaks).toEqual({ status: 'unavailable' });
    expect(cacheLife).toHaveBeenCalledWith('minutes');
  });

  it('should fall back without decoding when the file is not an MP3', async () => {
    // Given
    vi.mocked(fetch).mockResolvedValue(audioResponse(2, oggHeader));

    // When
    const audioPeaks = await getAudioPeaks(audioSrc);

    // Then
    expect(audioPeaks).toEqual({ status: 'unavailable' });
    expect(decoder).not.toHaveBeenCalled();
  });

  it('should fall back when the file cannot be decoded', async () => {
    // Given
    vi.mocked(fetch).mockResolvedValue(audioResponse(2));
    const free = decodeTo(() => {
      throw new Error('Not an MP3');
    });

    // When
    const audioPeaks = await getAudioPeaks(audioSrc);

    // Then
    expect(audioPeaks).toEqual({ status: 'unavailable' });
    expect(free).toHaveBeenCalledTimes(1);
  });

  it('should fall back when the file decodes to no samples', async () => {
    // Given
    vi.mocked(fetch).mockResolvedValue(audioResponse(2));
    decodeTo(() => new Float32Array(0));

    // When
    const audioPeaks = await getAudioPeaks(audioSrc);

    // Then
    expect(audioPeaks).toEqual({ status: 'unavailable' });
  });
});
