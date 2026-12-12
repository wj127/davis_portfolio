import type { CategoryMediumIcon } from '@/features/blog/category/category.types';

export const categoryIconSources = {
  arrowLeft: '/blog/category/arrow-left.svg',
  arrowRight: '/blog/category/arrow-right.svg',
  arrowUpRight: '/blog/category/arrow-up-right.svg',
  headphones: '/blog/category/headphones.svg',
  video: '/blog/category/video.svg',
} as const;

export const categoryMediumIconSize = 14;

export const categoryMediumIcons: Record<CategoryMediumIcon, { src: string; size: number }> = {
  headphones: { src: categoryIconSources.headphones, size: categoryMediumIconSize },
  video: { src: categoryIconSources.video, size: categoryMediumIconSize },
};
