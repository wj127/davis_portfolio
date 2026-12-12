import Image from 'next/image';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { formatBlogPublishedAt } from '@/features/blog/format-blog-date';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { categoryIconSources, categoryMediumIcons } from '@/features/blog/category/category.icons';
import type { CategoryPost } from '@/features/blog/category/category.types';
import styles from '@/features/blog/category/components/category-post-card/category-post-card.module.scss';

type CategoryPostCardProps = {
  post: CategoryPost;
  arriveIndex: number;
  categorySlug: string;
};

export const CategoryPostCard = ({ post, arriveIndex, categorySlug }: CategoryPostCardProps) => {
  const categoryPostCardTranslations = useTranslations('Blog');
  const format = useFormatter();
  const media = [
    ...(post.hasAudio
      ? [{ icon: 'headphones' as const, label: categoryPostCardTranslations('categoryPage.audio') }]
      : []),
    ...(post.hasVideo ? [{ icon: 'video' as const, label: categoryPostCardTranslations('categoryPage.video') }] : []),
  ];
  const titleId = `category-post-${post._id}`;

  return (
    <article id={post.slug} className={styles.frame}>
      <Link
        href={`/blog/${categorySlug}/${post.slug}`}
        className={styles.card}
        aria-labelledby={titleId}
        style={{ animationDelay: `${arriveIndex * 80}ms` }}
      >
        {post.coverImage?.url && (
          <div className={styles.cover}>
            <Image
              src={`${post.coverImage.url}?w=720&auto=format`}
              unoptimized
              alt={post.coverImage.alt ?? ''}
              fill
              sizes='(min-width: 1100px) 360px, (min-width: 768px) 50vw, 100vw'
              className={styles.coverImage}
            />
          </div>
        )}
        <div className={styles.body}>
          <h3 id={titleId} className={styles.title}>
            {post.title}
          </h3>
          {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
          <div className={styles.meta}>
            <p>
              {formatBlogPublishedAt(format, post.publishedAt)}
              {post.estimatedReadingTime > 0 &&
                ` · ${categoryPostCardTranslations('latestPosts.readingTime', { minutes: post.estimatedReadingTime })}`}
            </p>
            {media.length > 0 && (
              <ul className={styles.media}>
                {media.map((medium) => {
                  const mediumIcon = categoryMediumIcons[medium.icon];

                  return (
                    <li key={medium.label} className={styles.medium}>
                      <CategoryIcon src={mediumIcon.src} size={mediumIcon.size} />
                      <span>{medium.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <span className={styles.action}>
            {categoryPostCardTranslations('latestPosts.readPost')}
            <CategoryIcon src={categoryIconSources.arrowUpRight} size={16} />
          </span>
        </div>
      </Link>
    </article>
  );
};
