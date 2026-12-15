import { SWRConfig } from 'swr';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { CategoryPostList } from '@/features/blog/category/components/category-post-list/category-post-list';
import type { CategoryPostsPage } from '@/features/blog/category/category.types';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@/tests/client/test-utils';

let margin: string | undefined;
let intersect: (() => void) | undefined;
const categoryId = 'web';
function makePage(start: number, count: number, total: number) {
  const posts = Array.from({ length: count }, (_, index) => {
    const number = start + index;
    return {
      _id: String(number),
      title: `Post ${number}`,
      slug: `post-${number}`,
      publishedAt: '2026-01-01T00:00:00Z',
      estimatedReadingTime: 3,
      hasAudio: false,
      hasVideo: false,
    };
  });
  const last = posts.at(-1);
  return {
    posts,
    total,
    hasMore: start + count <= total,
    nextCursor: { lastId: last?._id ?? null, lastPublishedAt: last?.publishedAt ?? null },
  } satisfies CategoryPostsPage;
}
const first = makePage(1, 6, 20);
const second = makePage(7, 6, 20);
const cursor = { lastPublishedAt: first.nextCursor.lastPublishedAt!, lastId: first.nextCursor.lastId! };
const setup = (cache = new Map(), id = categoryId) =>
  render(
    <SWRConfig value={{ provider: () => cache }}>
      <CategoryPostList
        categorySlug='engineering'
        categoryId={id}
        initialPage={first}
        postsClassName='posts'
        sentinelClassName='sentinel'
      />
    </SWRConfig>,
  );

describe('category infinite scroll', () => {
  beforeEach(() => {
    margin = undefined;
    intersect = undefined;
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return query === '(min-width: 768px)' && window.innerWidth >= 768;
      },
    }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
          margin = options.rootMargin;
          intersect = () =>
            callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('uses two viewport heights for a single column and restores the desktop margin on resize', async () => {
    // Given
    vi.stubGlobal('innerWidth', 390);
    vi.stubGlobal('innerHeight', 844);
    setup();
    await waitFor(() => expect(margin).toBe('0px 0px 1688px 0px'));

    // When
    vi.stubGlobal('innerWidth', 768);
    fireEvent(window, new Event('resize'));

    // Then
    expect(margin).toBe('0px 0px 100% 0px');
  });

  it('uses the server page, fetches its cursor once and restores the cached category', async () => {
    // Given
    const fetcher = vi.fn().mockResolvedValue(Response.json({ categoryPosts: second }));
    vi.stubGlobal('fetch', fetcher);
    const cache = new Map();
    setup(cache);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(fetcher).not.toHaveBeenCalled();
    await waitFor(() => expect(intersect).toBeTypeOf('function'));

    // When
    await act(async () => {
      intersect!();
      intersect!();
    });

    // Then
    expect(screen.getByRole('link', { name: 'Post 7' }).getAttribute('href')).toBe('/blog/engineering/post-7');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(`/api/blog/web?${new URLSearchParams(cursor)}`);
    expect(screen.getAllByRole('article')).toHaveLength(12);
    expect(screen.getByRole('link', { name: 'Post 6' }).style.animationDelay).toBe('400ms');
    expect(screen.getByRole('link', { name: 'Post 7' }).style.animationDelay).toBe('0ms');
    expect(screen.getByRole('link', { name: 'Post 12' }).style.animationDelay).toBe('400ms');
    expect(screen.getByTestId('category-posts-sentinel')).toBeDefined();
    cleanup();
    setup(cache, 'other');
    expect(screen.getAllByRole('article')).toHaveLength(6);
    cleanup();
    setup(cache);
    expect(screen.getAllByRole('article')).toHaveLength(12);
  });

  it('replaces pending skeletons with cards through the partial fourth page', async () => {
    // Given
    let finishRequest: (response: Response) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            finishRequest = resolve;
          }),
      ),
    );
    const { container } = setup();
    let loaded = first.posts.length;
    for (const page of [second, makePage(13, 6, 20), makePage(19, 2, 20)]) {
      // When
      await waitFor(() => expect(intersect).toBeTypeOf('function'));
      await act(async () => intersect!());
      // Then
      expect(container.querySelectorAll('li[aria-hidden="true"]:not([data-testid])')).toHaveLength(page.posts.length);
      expect(screen.getAllByRole('article')).toHaveLength(loaded);
      await act(async () => finishRequest(Response.json({ categoryPosts: page })));
      loaded += page.posts.length;
    }
    expect(screen.getAllByRole('article')).toHaveLength(first.total);
    expect(screen.queryByTestId('category-posts-sentinel')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('keeps the first page on failure and retries the same cursor', async () => {
    // Given
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(Response.json({ categoryPosts: second }));
    vi.stubGlobal('fetch', fetcher);
    setup();
    await waitFor(() => expect(intersect).toBeTypeOf('function'));
    // When
    await act(async () => intersect!());
    const retry = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.getAllByRole('article')).toHaveLength(6);
    // When
    fireEvent.click(retry);
    // Then
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(12));
    expect(fetcher.mock.calls[0]).toEqual(fetcher.mock.calls[1]);
  });
});
