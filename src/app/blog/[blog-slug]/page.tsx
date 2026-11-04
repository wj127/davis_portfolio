export const instant = false;

import { getCategories } from '@/features/blog/blog.data';
import { notFound } from 'next/navigation';

export default async function BlogPage(props: { params: Promise<{ 'blog-slug': string }> }) {
  const categories = await getCategories();
  const { 'blog-slug': blogSlug } = await props.params;
  const category = categories.find((category) => category.slug === blogSlug);
  if (!category) return notFound();
  return <div>BlogPage: {blogSlug}</div>;
}
