import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import type { LatestPosts as LatestPost } from '@/features/blog/contracts/latest-posts';
import styles from '@/features/blog/components/latest-posts/latest-posts.module.scss';

type LatestPostsProps = {
  posts: LatestPost[];
};

export const LatestPosts = async ({ posts }: LatestPostsProps) => {
  const [latestPostsTranslations, locale] = await Promise.all([getTranslations('Blog.latestPosts'), getLocale()]);
  const publishedDateFormatter = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <section aria-labelledby='latest-posts-heading'>
      <h2 id='latest-posts-heading'>{latestPostsTranslations('title')}</h2>
      <div className={styles.posts}>
        {posts.map((post) => (
          <Link className={styles.card} key={post._id} href={`/blog/${post.primaryCategory.slug}/${post.slug}`}>
            <small>
              {post.primaryCategory.title} · {publishedDateFormatter.format(new Date(post.publishedAt))}
            </small>
            <h3>{post.title}</h3>
            <span>
              {latestPostsTranslations('readingTime', { minutes: post.estimatedReadingTime })}
              <ArrowUpRight aria-hidden='true' />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};
