import { Suspense } from 'react';
import { Bruno_Ace } from 'next/font/google';
import { getTranslations } from 'next-intl/server';
import { getCategories } from '@/features/blog/blog.data';
import { CategoryCard } from '@/features/blog/components/category-card/category-card';
import { LagoonGlassBackground } from '@/features/blog/components/lagoon-glass-background/lagoon-glass-background';
import {
  LatestPostsSection,
  LatestPostsSectionFallback,
} from '@/features/blog/components/latest-posts-section/latest-posts-section';
import styles from '@/app/blog/blog.module.scss';

const brunoAce = Bruno_Ace({ subsets: ['latin'], weight: '400', variable: '--blog-heading-font' });

export default async function BlogPage() {
  const [blogTranslations, categories] = await Promise.all([getTranslations('Blog'), getCategories()]);

  return (
    <div className={styles.page}>
      <LagoonGlassBackground />

      <div className={`${styles.content} ${brunoAce.variable}`}>
        <header className={styles.hero}>
          <svg className={styles.art} viewBox='0 0 540 260' aria-hidden='true' fill='none' stroke='currentColor'>
            <circle cx='317' cy='127' r='85' fill='currentColor' opacity='.13' />
            <circle cx='317' cy='127' r='71' strokeWidth='2' />
            {Array.from({ length: 28 }, (_, i) => (
              <path
                key={i}
                opacity={1 - i * 0.029}
                d={`M-20 ${200 + i * 3} Q85 ${234 - i * 3} 169 ${148 + i * 4} T340 ${137 + i * 4} Q431 ${195 + i * 5} 560 ${65 + i * 6}`}
              />
            ))}
          </svg>
          <div>
            <h1>{blogTranslations('title')}</h1>
            <p>{blogTranslations('description')}</p>
          </div>
        </header>
        <section aria-labelledby='blog-categories-heading'>
          <h2 id='blog-categories-heading'>{blogTranslations('categories.title')}</h2>
          <div className={styles.grid}>
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        </section>
        <Suspense fallback={<LatestPostsSectionFallback />}>
          <LatestPostsSection />
        </Suspense>
      </div>
    </div>
  );
}
