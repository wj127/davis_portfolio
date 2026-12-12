import { beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryClient } from '@/tests/server/blog/helpers';
import { POST_BY_SLUG_QUERY } from '@/sanity/queries/post.query';
import { getPost } from '@/features/blog/category/post/post.data';
import { PostSchema } from '@/features/blog/contracts/posts';
import type { BlogPost } from '@/features/blog/category/post/post.types';

vi.mock('@/sanity/client', () => ({
  client: inMemoryClient,
  projectId: 'some-project-id',
  dataset: 'production',
  apiVersion: '2026-05-15',
}));

vi.mock('next/cache');

const blogPost: BlogPost = {
  _id: 'post-1',
  title: 'The quiet power of semantic HTML',
  slug: 'semantic-html',
  excerpt: 'Better structure, fewer workarounds.',
  estimatedReadingTime: 7,
  publishedAt: '2026-09-24T00:00:00.000Z',
  primaryCategory: {
    _id: 'category-1',
    title: 'Web Development',
    slug: 'web-development',
  },
  audioUrl: 'https://cdn.sanity.io/files/db3qh9tf/production/audio.mp3',
  youtubeUrl: 'https://www.youtube.com/watch?v=abc123xyz89',
  body: [
    {
      _key: 'paragraph',
      _type: 'block',
      style: 'normal',
      children: [{ _key: 'span', _type: 'span', text: 'A paragraph.' }],
    },
    {
      _key: 'image',
      _type: 'image',
      alt: 'Workbench photo',
      caption: 'The workbench.',
      url: 'https://cdn.sanity.io/images/workbench.jpg',
    },
    {
      _key: 'quote',
      _type: 'quote',
      text: 'A component is only reusable if it still works.',
      attribution: 'A note from my workbench',
    },
  ],
  relatedPosts: [
    {
      _id: 'post-2',
      title: 'Related post',
      slug: 'related-post',
      publishedAt: '2026-09-01T00:00:00.000Z',
      estimatedReadingTime: 4,
      excerpt: 'Another note.',
      hasAudio: false,
      hasVideo: true,
      coverImage: { url: 'https://cdn.sanity.io/images/cover.jpg', alt: 'Cover' },
    },
  ],
};

describe('getPost', () => {
  beforeEach(() => {
    inMemoryClient.clearData();
  });

  it('should return the post for a category slug and post slug', async () => {
    // Given
    inMemoryClient.setData(POST_BY_SLUG_QUERY, blogPost);

    // When
    const result = await getPost('web-development', 'semantic-html');

    // Then
    expect(result).toEqual(blogPost);
  });

  it('should return null when Sanity has no matching post', async () => {
    // Given
    inMemoryClient.setData(POST_BY_SLUG_QUERY, null);

    // When
    const result = await getPost('web-development', 'missing');

    // Then
    expect(result).toBeNull();
  });

  it('should throw when the category slug is missing', async () => {
    // When - Then
    await expect(getPost('', 'semantic-html')).rejects.toThrow('Category slug is required');
  });

  it('should throw when the post slug is missing', async () => {
    // When - Then
    await expect(getPost('web-development', '')).rejects.toThrow('Post slug is required');
  });
});

describe('PostSchema', () => {
  it('should accept every default Studio block style from h1 through h6', () => {
    // Given
    const styles = ['normal', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote'] as const;

    // When
    const parsed = PostSchema.parse({
      _id: 'post-1',
      _type: 'post',
      title: 'Title',
      slug: 'title',
      excerpt: 'Excerpt',
      estimatedReadingTime: 7,
      primaryCategory: { _type: 'reference', _ref: 'category-1' },
      coverImage: {
        _type: 'image',
        asset: { _type: 'reference', _ref: 'image-1' },
      },
      publishedAt: '2026-09-24T00:00:00.000Z',
      body: styles.map((style) => ({
        _key: style,
        _type: 'block',
        style,
        children: [{ _key: `${style}-span`, _type: 'span', text: style }],
      })),
    });

    // Then
    expect(parsed.body.map((block) => (block._type === 'block' ? block.style : block._type))).toEqual([...styles]);
  });

  it('should accept an optional image caption and a quote with optional attribution', () => {
    // Given
    const document = {
      _id: 'post-1',
      _type: 'post' as const,
      title: 'Title',
      slug: 'title',
      excerpt: 'Excerpt',
      estimatedReadingTime: 7,
      primaryCategory: { _type: 'reference' as const, _ref: 'category-1' },
      coverImage: {
        _type: 'image' as const,
        asset: { _type: 'reference' as const, _ref: 'image-1' },
      },
      publishedAt: '2026-09-24T00:00:00.000Z',
      body: [
        {
          _key: 'image',
          _type: 'image' as const,
          alt: 'Workbench',
          caption: 'The workbench.',
          asset: { _type: 'reference' as const, _ref: 'image-1' },
        },
        {
          _key: 'quote',
          _type: 'quote' as const,
          text: 'A component is only reusable if it still works.',
          attribution: 'A note from my workbench',
        },
        {
          _key: 'quote-plain',
          _type: 'quote' as const,
          text: 'No attribution.',
        },
      ],
    };

    // When
    const parsed = PostSchema.parse(document);

    // Then
    expect(parsed.body[0]).toMatchObject({ _type: 'image', caption: 'The workbench.' });
    expect(parsed.body[1]).toEqual({
      _key: 'quote',
      _type: 'quote',
      text: 'A component is only reusable if it still works.',
      attribution: 'A note from my workbench',
    });
    expect(parsed.body[2]).toEqual({
      _key: 'quote-plain',
      _type: 'quote',
      text: 'No attribution.',
    });
  });
});
