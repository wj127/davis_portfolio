'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import styles from '@/features/blog/category/components/category-empty-posts/category-empty-posts.module.scss';

type CategoryEmptyPostsProps = {
  publishedCount: number;
};

export const CategoryEmptyPosts = ({ publishedCount }: CategoryEmptyPostsProps) => {
  const categoryPageTranslations = useTranslations('Blog.categoryPage');
  const blogTranslations = useTranslations('Blog');
  const formattedCount = String(publishedCount);

  return (
    <div className={styles.empty}>
      <div className={styles.message}>
        <p className={styles.title}>{categoryPageTranslations('emptyTitle')}</p>
        <p className={styles.body}>{categoryPageTranslations('emptyBody')}</p>
      </div>
      <Link href='/blog' className={styles.action}>
        <CategoryIcon src={categoryIconSources.arrowRight} size={18} />
        {categoryPageTranslations('back')}
      </Link>
      <p className={styles.count}>{blogTranslations('postCount', { count: publishedCount, formattedCount })}</p>
    </div>
  );
};
