import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCategoryPosts, inMemoryClient } from '@/tests/server/blog/helpers';
import { POSTS_BY_CATEGORY_QUERY } from '@/sanity/queries/posts.query';
import { getCategoryPosts } from '@/features/blog/category/category.data';

vi.mock('@/sanity/client', () => ({
  client: inMemoryClient,
  projectId: 'some-project-id',
  dataset: 'production',
  apiVersion: '2026-05-15',
}));

vi.mock('next/cache');

describe('getCategoryPosts', () => {
  beforeEach(() => {
    inMemoryClient.clearData();
  });

  it('should return the latest posts, total count and next cursor for a given category id', async () => {
    // Given
    const newPosts = createCategoryPosts('category-1', 7);
    const postsToBeReturned = newPosts.slice(0, 6);
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts: newPosts, total: newPosts.length });

    // When
    const result = await getCategoryPosts('category-1');

    // Then
    expect(result).toEqual({
      posts: postsToBeReturned,
      total: newPosts.length,
      nextCursor: {
        lastPublishedAt: newPosts[newPosts.length - 2].publishedAt,
        lastId: newPosts[newPosts.length - 2]._id,
      },
      hasMore: true,
    });
    expect(result.posts).toHaveLength(6);
  });

  it('should return the next paginated result of posts', async () => {
    // Given
    const posts = createCategoryPosts('category-1', 7);
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts, total: posts.length });
    const result = await getCategoryPosts('category-1');
    const newPosts = createCategoryPosts('category-1', 7, 7);
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts: newPosts, total: newPosts.length });

    // When
    const newResult = await getCategoryPosts('category-1', {
      lastPublishedAt: result.nextCursor.lastPublishedAt!,
      lastId: result.nextCursor.lastId!,
    });

    // Then
    expect(newResult.nextCursor.lastPublishedAt).not.toEqual(result.nextCursor.lastPublishedAt);
    expect(newResult.nextCursor.lastId).not.toEqual(result.nextCursor.lastId);
    expect(newResult.posts).not.toEqual(result.posts);
    expect(newResult.hasMore).toBeTruthy();
  });

  it('should return hasMore to false when the pagination is done', async () => {
    // Given
    const posts = createCategoryPosts('category-1', 6);
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts, total: posts.length });

    // When
    const result = await getCategoryPosts('category-1');

    // Then
    expect(result.hasMore).toBeFalsy();
  });

  it('should return empty cursor if there are no more posts', async () => {
    // Given
    const posts = createCategoryPosts('category-1', 6);
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts, total: posts.length });
    const result = await getCategoryPosts('category-1');
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts: [], total: 6 });

    // When
    const newResult = await getCategoryPosts('category-1', {
      lastPublishedAt: result.nextCursor.lastPublishedAt!,
      lastId: result.nextCursor.lastId!,
    });

    // Then
    expect(newResult.posts).toHaveLength(0);
    expect(newResult.nextCursor.lastPublishedAt).toBeNull();
    expect(newResult.nextCursor.lastId).toBeNull();
  });

  it('should accept a cursor whose lastId is 0', async () => {
    // Given
    inMemoryClient.setData(POSTS_BY_CATEGORY_QUERY, { posts: [], total: 0 });

    // When
    const result = await getCategoryPosts('category-1', {
      lastPublishedAt: '2026-01-01T00:00:00.000Z',
      lastId: 0,
    });

    // Then
    expect(result.posts).toEqual([]);
    expect(result.nextCursor).toEqual({ lastPublishedAt: null, lastId: null });
  });

  it('should throw an error if either on cursor property is missing while the other is provided', async () => {
    // When - Then
    await expect(getCategoryPosts('category-1', { lastPublishedAt: '2026-01-01T00:00:00.000Z' })).rejects.toThrow();
    await expect(getCategoryPosts('category-1', { lastId: '1' })).rejects.toThrow();
  });

  it('should throw a BadRequest error if no category id is provided', async () => {
    // When - Then
    await expect(getCategoryPosts('')).rejects.toThrow('Category ID is required');
  });
});
