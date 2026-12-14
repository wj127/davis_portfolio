import { beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryClient } from '@/tests/server/blog/helpers';
import { POST_BY_SLUG_QUERY } from '@/sanity/queries/post.query';
import { getPost } from '@/features/blog/category/post/post.data';
import { PostSchema } from '@/features/blog/contracts/posts';
import type { BlogPostQuery } from '@/features/blog/category/post/post.schema';

vi.mock('@/sanity/client', () => ({
  client: inMemoryClient,
  projectId: 'some-project-id',
  dataset: 'production',
  apiVersion: '2026-05-15',
}));

vi.mock('next/cache');

const blogPost: BlogPostQuery = {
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
      asset: { _type: 'reference', _ref: 'image-workbench-1600x900-jpg' },
      crop: { top: 0, bottom: 0, left: 0.1, right: 0.1 },
      hotspot: { x: 0.5, y: 0.4, height: 0.25, width: 0.3 },
      dimensions: { width: 1600, height: 900 },
    },
    {
      _key: 'code',
      _type: 'code',
      filename: 'index.html',
      language: 'html',
      highlightedLines: [2],
      code: '<main>\n  <h1>Notes</h1>\n</main>',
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
    expect(result).toMatchObject({
      _id: blogPost._id,
      title: blogPost.title,
      slug: blogPost.slug,
      audioUrl: blogPost.audioUrl,
    });
    const image = result?.body.find((block) => block._type === 'image');
    expect(image).toMatchObject({
      alt: 'Workbench photo',
      caption: 'The workbench.',
      width: 1280,
      height: 900,
    });
    expect(image && 'src' in image ? image.src : '').toContain('auto=format');
    expect(image && 'src' in image ? image.src : '').toContain('q=75');
    expect(image && 'src' in image ? image.src : '').toContain('rect=');
    expect(image && 'srcSet' in image ? image.srcSet : '').toContain('640w');
    expect(image && 'srcSet' in image ? image.srcSet : '').toContain('960w');
    expect(image && 'srcSet' in image ? image.srcSet : '').toContain('1280w');
    const code = result?.body.find((block) => block._type === 'code');
    expect(code && 'highlightedHtml' in code ? code.highlightedHtml : '').toContain('highlighted');
    expect(code && 'highlightedHtml' in code ? code.highlightedHtml : '').toContain('var(--post-code-');
  });

  it('should accept a normal paragraph when list fields are null', async () => {
    // Given
    inMemoryClient.setData(POST_BY_SLUG_QUERY, {
      ...blogPost,
      body: [
        {
          _key: 'paragraph',
          _type: 'block',
          style: 'normal',
          listItem: null,
          level: null,
          markDefs: [{ _key: 'link', _type: 'link', href: null }],
          children: [{ _key: 'span', _type: 'span', text: 'A paragraph.', marks: null }],
        },
        {
          _key: 'unset-style',
          _type: 'block',
          style: null,
          listItem: null,
          level: null,
          markDefs: null,
          children: [{ _key: 'unset-span', _type: 'span', text: 'Unset style.', marks: null }],
        },
      ],
    });

    // When
    const result = await getPost('web-development', 'semantic-html');

    // Then
    expect(result?.body[0]).toMatchObject({
      _type: 'block',
      style: 'normal',
      listItem: null,
      level: null,
      markDefs: [{ href: null }],
      children: [{ text: 'A paragraph.', marks: null }],
    });
    expect(result?.body[1]).toMatchObject({
      _type: 'block',
      style: null,
      markDefs: null,
    });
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
