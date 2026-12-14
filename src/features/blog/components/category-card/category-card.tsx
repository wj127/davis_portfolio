import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Braces } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { BlogCategory } from '@/features/blog/contracts/categories';
import styles from '@/features/blog/components/category-card/category-card.module.scss';

type CategoryCardProps = {
  category: BlogCategory;
};

export const CategoryCard = ({ category }: CategoryCardProps) => {
  const blogTranslations = useTranslations('Blog');

  return (
    <Link href={`/blog/${category.slug}`} className={styles.card}>
      <div className={styles.cover}>
        {category.image ? (
          <Image src={category.image.url} alt={category.image.alt ?? ''} fill unoptimized />
        ) : (
          <Braces size={64} aria-hidden='true' />
        )}
      </div>
      <div className={styles.copy}>
        <span className={styles.arrow}>
          <ArrowUpRight aria-hidden='true' />
        </span>
        <h3>{category.title}</h3>
        {category.description && <p>{category.description}</p>}
        {category.postCount > 0 && (
          <span className={styles.count}>
            {blogTranslations('postCount', { count: category.postCount, formattedCount: String(category.postCount) })}
          </span>
        )}
      </div>
    </Link>
  );
};
