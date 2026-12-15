'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import useSWRInfinite from 'swr/infinite';
import type { CategoryPostsPage } from '@/features/blog/category/category.types';
import { CategoryPostCard } from '@/features/blog/category/components/category-post-card/category-post-card';
import styles from '@/features/blog/category/components/category-post-card/category-post-card.module.scss';

type CategoryPostListProps = {
  categoryId: string;
  categorySlug: string;
  initialPage: CategoryPostsPage;
  postsClassName: string;
  sentinelClassName: string;
};

async function fetchPage(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load posts (${response.status})`);
  return (await response.json()).categoryPosts as CategoryPostsPage;
}

export function CategoryPostList({
  categoryId,
  categorySlug,
  initialPage,
  postsClassName,
  sentinelClassName,
}: CategoryPostListProps) {
  const [bottomMargin, setBottomMargin] = useState<string | null>(null);
  const categoryPostListTranslations = useTranslations('Blog.categoryPage');
  const sentinelRef = useRef<HTMLLIElement>(null);
  const {
    data = [],
    error,
    isValidating,
    setSize,
    size,
  } = useSWRInfinite<CategoryPostsPage>(
    (index, previousPage: CategoryPostsPage | null) => {
      const page = index === 0 ? initialPage : previousPage;
      if (!page?.hasMore) return null;
      const { lastPublishedAt, lastId } = page.nextCursor;
      if (!lastPublishedAt || !lastId) return null;
      return `/api/blog/${encodeURIComponent(categoryId)}?${new URLSearchParams({ lastPublishedAt, lastId })}`;
    },
    fetchPage,
    {
      initialSize: 0,
      revalidateFirstPage: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );
  const loadedPages = data.length;
  const hasMore = (data.at(-1) ?? initialPage).hasMore;
  const posts = [initialPage, ...data].flatMap((page) => page.posts);
  const pendingCards =
    isValidating && size > loadedPages
      ? Math.min(initialPage.posts.length, Math.max(0, initialPage.total - posts.length))
      : 0;

  useEffect(() => {
    // Match the breakpoint where the posts grid switches to two columns.
    const multiColumn = window.matchMedia('(min-width: 768px)');
    const updateMargin = () => setBottomMargin(multiColumn.matches ? '100%' : `${2 * window.innerHeight}px`);
    updateMargin();
    window.addEventListener('resize', updateMargin);
    return () => window.removeEventListener('resize', updateMargin);
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!bottomMargin || !sentinel || !hasMore || error || isValidating || size > loadedPages) return;
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!active || !entries.some((entry) => entry.isIntersecting)) return;
        active = false;
        observer.disconnect();
        void setSize(loadedPages + 1);
      },
      { rootMargin: `0px 0px ${bottomMargin} 0px` },
    );
    observer.observe(sentinel);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [bottomMargin, hasMore, error, isValidating, loadedPages, setSize, size]);

  return (
    <ul className={postsClassName}>
      {[initialPage, ...data].flatMap((page) =>
        page.posts.map((post, indexOnPage) => (
          <li key={post._id}>
            <CategoryPostCard categorySlug={categorySlug} post={post} arriveIndex={indexOnPage} />
          </li>
        )),
      )}
      {Array.from({ length: pendingCards }, (_, index) => (
        <li key={`skeleton-${index}`} aria-hidden='true' className={styles.skeleton}>
          <div className={styles.cover} />
          <div className={styles.body}>
            <span />
            <span />
            <span />
          </div>
        </li>
      ))}
      {hasMore && (
        <li ref={sentinelRef} className={sentinelClassName} data-testid='category-posts-sentinel' aria-hidden='true' />
      )}
      {isValidating && size > loadedPages && <li role='status'>{categoryPostListTranslations('loading')}</li>}
      {error && (
        <li role='alert'>
          {categoryPostListTranslations('loadError')}{' '}
          <button type='button' disabled={isValidating} onClick={() => void setSize(loadedPages + 1)}>
            {categoryPostListTranslations('retry')}
          </button>
        </li>
      )}
    </ul>
  );
}
