export const instant = false;

import { JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { PostArticle } from '@/features/blog/category/post/components/post-article/post-article';
// import { getPost } from '@/features/blog/category/post/post.data';
import { getPost } from '@/features/blog/category/post/post.fake';

const postCodeFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-post-code',
});

type BlogPostRouteProps = PageProps<'/blog/[categorySlug]/[postSlug]'>;

export default async function BlogPostRoute({ params }: BlogPostRouteProps) {
  const { categorySlug, postSlug } = await params;
  const post = await getPost(categorySlug, postSlug);
  if (!post) notFound();

  return <PostArticle post={post} codeFontClassName={postCodeFont.variable} />;
}
