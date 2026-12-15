import { highlightPostCode } from '@/features/blog/category/post/highlight-post-code';
import { presentPostImage } from '@/features/blog/category/post/post-image';
import { BlogPostSchema, type BlogPostQuery } from '@/features/blog/category/post/post.schema';

export const presentBlogPost = async (post: BlogPostQuery) => {
  const body = (
    await Promise.all(
      post.body.map(async (block) => {
        if (block._type === 'image') return presentPostImage(block);
        if (block._type === 'code') return { ...block, highlightedHtml: await highlightPostCode(block) };
        return block;
      }),
    )
  ).filter((block) => block !== null);

  return BlogPostSchema.parse({ ...post, body });
};
