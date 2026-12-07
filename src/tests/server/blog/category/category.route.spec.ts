import { vi, describe, it, expect, Mock, beforeEach } from 'vitest';
import { GET } from '@/app/api/blog/[categoryId]/route';
import { NextRequest } from 'next/server';
import { getCategoryPosts } from '@/features/blog/category/category.data';

vi.mock('@/features/blog/category/category.data', () => ({
  getCategoryPosts: vi.fn(),
}));

describe('GET /api/blog/[categoryId]', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should return 200 and the category posts if the categoryId is provided', async () => {
    // Given
    const categoryPosts = {
      posts: [],
      total: 0,
      nextCursor: {
        lastPublishedAt: undefined,
        lastId: undefined,
      },
      hasMore: false,
    };
    (getCategoryPosts as Mock).mockResolvedValue(categoryPosts);

    // When
    const response = await GET(new NextRequest('http://localhost/api/blog?lastPublishedAt=2026-01-01&lastId=1'), {
      params: Promise.resolve({ categoryId: 'web' }),
    });

    // Then
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ categoryPosts });
    expect(getCategoryPosts).toHaveBeenCalledWith('web', { lastPublishedAt: '2026-01-01', lastId: '1' });
  });

  it('should return 400 if categoryId is not provided', async () => {
    const response = await GET(new NextRequest('http://localhost/api/blog'), {
      params: undefined as unknown as Promise<{ categoryId: string }>,
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Category ID is required' });
  });

  it('should return 400 if lastPublishedAt or lastId is not provided', async () => {
    // Given
    (getCategoryPosts as Mock).mockRejectedValue(
      new Error('Both lastPublishedAt and lastId are required for pagination'),
    );

    // When
    const response = await GET(new NextRequest('http://localhost/api/blog?lastPublishedAt=2026-01-01'), {
      params: Promise.resolve({ categoryId: 'web' }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Both lastPublishedAt and lastId are required for pagination' });
  });

  it('should return 500 if an unknown error occurs', async () => {
    // Given
    (getCategoryPosts as Mock).mockRejectedValue(new Error('An unknown error occurred'));

    // When
    const response = await GET(new NextRequest('http://localhost/api/blog?lastPublishedAt=2026-01-01'), {
      params: Promise.resolve({ categoryId: 'web' }),
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'An unknown error occurred' });
  });
});
