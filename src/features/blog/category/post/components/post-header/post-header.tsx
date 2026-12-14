'use client';

import { Bruno_Ace } from 'next/font/google';
import { useFormatter, useTranslations } from 'next-intl';
import { formatBlogPublishedAt } from '@/features/blog/format-blog-date';
import type { BlogPost } from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-header/post-header.module.scss';

const brunoAce = Bruno_Ace({
  subsets: ['latin'],
  weight: '400',
});

type PostHeaderProps = {
  post: BlogPost;
};

export const PostHeader = ({ post }: PostHeaderProps) => {
  const postHeaderTranslations = useTranslations('Blog');
  const format = useFormatter();
  const publishedAt = formatBlogPublishedAt(format, post.publishedAt);

  return (
    <header className={styles.header}>
      <h1 className={`${styles.title} ${brunoAce.className}`}>{post.title}</h1>
      <p className={styles.meta}>
        MRDAVIS · {publishedAt} ·{' '}
        {postHeaderTranslations('latestPosts.readingTime', { minutes: post.estimatedReadingTime })}
      </p>
      {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
    </header>
  );
};
