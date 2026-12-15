import Link from 'next/link';
import Image from 'next/image';
import { Bruno_Ace } from 'next/font/google';
import { LagoonGlassBackground } from '@/features/blog/components/lagoon-glass-background/lagoon-glass-background';
import { getTranslations } from 'next-intl/server';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { CategoryEmptyPosts } from '@/features/blog/category/components/category-empty-posts/category-empty-posts';
import { CategoryPostList } from '@/features/blog/category/components/category-post-list/category-post-list';
import styles from '@/features/blog/category/components/category-page/category-page.module.scss';
import { getCategoryPosts } from '@/features/blog/category/category.data';
import type { BlogCategory } from '@/features/blog/contracts/categories';

const brunoAce = Bruno_Ace({
  subsets: ['latin'],
  weight: '400',
});

type CategoryPageProps = {
  category: BlogCategory;
};

export const CategoryPage = async ({ category }: CategoryPageProps) => {
  const [categoryPostsPageOne, categoryTranslations] = await Promise.all([
    getCategoryPosts(category._id),
    getTranslations('Blog'),
  ]);

  return (
    <div className={styles.page}>
      <LagoonGlassBackground />

      <div className={styles.content}>
        <Link href='/blog' className={styles.back}>
          <CategoryIcon src={categoryIconSources.arrowLeft} size={18} />
          {categoryTranslations('categoryPage.back')}
        </Link>

        <header className={styles.intro}>
          <div className={styles.hero}>
            {category.image && (
              <Image
                src={category.image.url}
                unoptimized
                alt={category.image.alt ?? ''}
                fill
                preload
                sizes='(min-width: 1184px) 1120px, 100vw'
                className={styles.heroImage}
              />
            )}
            <div className={styles.scrim} />
            <h1 className={`${styles.title} ${brunoAce.className}`}>{category.title}</h1>
          </div>
          <div className={styles.introCopy}>
            {category.description && <p className={styles.description}>{category.description}</p>}
            <p className={styles.summary}>
              {categoryTranslations('postCount', {
                count: category.postCount,
                formattedCount: String(category.postCount),
              })}
            </p>
          </div>
        </header>

        <section className={styles.archive} aria-labelledby='category-posts-heading'>
          <div className={styles.archiveHeading}>
            <h2 id='category-posts-heading' className={styles.archiveTitle}>
              {categoryTranslations('categoryPage.posts')}
            </h2>
            <p>{categoryTranslations('categoryPage.sort')}</p>
          </div>

          {categoryPostsPageOne.posts.length === 0 ? (
            <CategoryEmptyPosts publishedCount={categoryPostsPageOne.total} />
          ) : (
            <CategoryPostList
              initialPage={categoryPostsPageOne}
              key={category._id}
              categoryId={category._id}
              categorySlug={category.slug}
              postsClassName={styles.posts}
              sentinelClassName={styles.sentinel}
            />
          )}
        </section>
      </div>
    </div>
  );
};
