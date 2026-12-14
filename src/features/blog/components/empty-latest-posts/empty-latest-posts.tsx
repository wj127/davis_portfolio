import Link from 'next/link';
import { ArrowUpRight, PenLine } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import styles from '@/features/blog/components/empty-latest-posts/empty-latest-posts.module.scss';

export const EmptyLatestPosts = async () => {
  const latestPostsTranslations = await getTranslations('Blog.latestPosts');

  return (
    <section aria-labelledby='latest-posts-heading'>
      <h2 id='latest-posts-heading'>{latestPostsTranslations('title')}</h2>
      <div className={styles.empty}>
        <PenLine size={38} aria-hidden='true' />
        <div>
          <h3>{latestPostsTranslations('emptyTitle')}</h3>
          <p>{latestPostsTranslations('emptyBody')}</p>
        </div>
        <Link href='/about-me'>
          {latestPostsTranslations('aboutMe')}
          <ArrowUpRight size={18} aria-hidden='true' />
        </Link>
      </div>
    </section>
  );
};
