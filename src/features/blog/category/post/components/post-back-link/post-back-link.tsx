'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import styles from '@/features/blog/category/post/components/post-back-link/post-back-link.module.scss';

type PostBackLinkProps = {
  categorySlug: string;
  categoryTitle: string;
  variant: 'category' | 'return';
};

export const PostBackLink = ({ categorySlug, categoryTitle, variant }: PostBackLinkProps) => {
  const postBackLinkTranslations = useTranslations('Blog');
  const label =
    variant === 'return'
      ? postBackLinkTranslations('postPage.backToCategory', { category: categoryTitle })
      : categoryTitle;

  return (
    <Link href={`/blog/${categorySlug}`} className={styles.back}>
      <CategoryIcon src={categoryIconSources.arrowLeft} size={18} />
      {label}
    </Link>
  );
};
