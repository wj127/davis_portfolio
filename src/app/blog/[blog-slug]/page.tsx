export const instant = false;

import { getCategories } from '@/features/blog/blog.data';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CategoryPage } from '@/features/blog/category/components/category-page/category-page';

type CategoryRouteProps = PageProps<'/blog/[blog-slug]'>;

async function getRouteCategory(params: CategoryRouteProps['params']) {
  const [categories, { 'blog-slug': slug }] = await Promise.all([getCategories(), params]);
  return categories.find((category) => category.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: CategoryRouteProps): Promise<Metadata> {
  const category = await getRouteCategory(params);
  return { title: category.title, description: category.description };
}

export default async function BlogCategoryPage({ params }: CategoryRouteProps) {
  return <CategoryPage category={await getRouteCategory(params)} />;
}
