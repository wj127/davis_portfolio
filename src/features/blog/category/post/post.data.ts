'use cache';

import { cacheLife } from 'next/cache';
import { toSeconds } from 'duration-fns';
import { client } from '@/sanity/client';
import { POST_BY_SLUG_QUERY } from '@/sanity/queries/post.query';
import { presentBlogPost } from '@/features/blog/category/post/present-post';
import { BlogPostQuerySchema, type BlogPostQuery } from '@/features/blog/category/post/post.schema';

export const getPost = async (categorySlug: string, postSlug: string) => {
  cacheLife({
    stale: toSeconds({ minutes: 25 }),
    revalidate: toSeconds({ hours: 1 }),
    expire: toSeconds({ hours: 12 }),
  });
  if (!categorySlug) throw new Error('Category slug is required');
  if (!postSlug) throw new Error('Post slug is required');

  const post = await client.fetch<BlogPostQuery | null>(POST_BY_SLUG_QUERY, { categorySlug, postSlug });
  if (!post || typeof post !== 'object' || !('_id' in post)) return null;
  return presentBlogPost(BlogPostQuerySchema.parse(post));
};
