'use cache';

import { client } from '@/sanity/client';
import { POSTS_BY_CATEGORY_QUERY } from '@/sanity/queries/posts.query';
import { cacheLife } from 'next/cache';
import { toSeconds } from 'duration-fns';
import { CategoryPostPaginationParams } from '@/types/category';

type CategoryPost = {
  _id: string;
  title: string;
  slug: string;
  coverImage?: object;
  publishedAt: string;
  estimatedReadingTime: number;
  excerpt?: string;
  hasAudio: boolean;
  hasVideo: boolean;
};

type CategoryPostsResult = {
  posts: CategoryPost[];
  total: number;
  hasMore: boolean;
};

const isMissingCursorValue = (cursorValue: string | number | null | undefined) =>
  cursorValue === undefined || cursorValue === null || cursorValue === '';

export const getCategoryPosts = async (categoryId: string, cursor?: CategoryPostPaginationParams['cursor']) => {
  cacheLife({
    stale: toSeconds({ minutes: 25 }),
    revalidate: toSeconds({ hours: 1 }),
    expire: toSeconds({ hours: 12 }),
  });
  if (!categoryId) throw new Error('Category ID is required');
  if (cursor && (isMissingCursorValue(cursor.lastPublishedAt) || isMissingCursorValue(cursor.lastId))) {
    throw new Error('Both lastPublishedAt and lastId are required for pagination');
  }

  const categoryPosts = await client.fetch<CategoryPostsResult>(POSTS_BY_CATEGORY_QUERY, {
    categoryId,
    lastPublishedAt: cursor?.lastPublishedAt ?? null,
    lastId: cursor?.lastId ?? null,
  });

  const nextCursor: { lastPublishedAt: string | null; lastId: string | null } = { lastPublishedAt: null, lastId: null };
  const hasMore = categoryPosts.posts?.length === 7;
  if (hasMore) {
    nextCursor.lastPublishedAt = categoryPosts.posts[categoryPosts.posts.length - 2].publishedAt;
    nextCursor.lastId = categoryPosts.posts[categoryPosts.posts.length - 2]._id;
    return { posts: categoryPosts.posts.slice(0, 6), total: categoryPosts.total, nextCursor, hasMore };
  } else if (categoryPosts.posts?.length > 0) {
    nextCursor.lastPublishedAt = categoryPosts.posts[categoryPosts.posts.length - 1].publishedAt;
    nextCursor.lastId = categoryPosts.posts[categoryPosts.posts.length - 1]._id;
  }

  return { ...categoryPosts, nextCursor, hasMore };
};
