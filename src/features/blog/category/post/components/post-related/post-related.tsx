'use client';

import { useTranslations } from 'next-intl';
import { CategoryPostCard } from '@/features/blog/category/components/category-post-card/category-post-card';
import { PostBackLink } from '@/features/blog/category/post/components/post-back-link/post-back-link';
import type { BlogPost } from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-related/post-related.module.scss';

type PostRelatedProps = {
  post: BlogPost;
};

export const PostRelated = ({ post }: PostRelatedProps) => {
  const postRelatedTranslations = useTranslations('Blog');
  const categoryTitle = post.primaryCategory.title;

  return (
    <section className={styles.related} aria-labelledby='post-related-heading'>
      <div className={styles.heading}>
        <h2 id='post-related-heading'>{postRelatedTranslations('postPage.relatedTitle')}</h2>
        <p>{postRelatedTranslations('postPage.relatedDescription', { category: categoryTitle })}</p>
      </div>
      {post.relatedPosts.length > 0 && (
        <ul className={styles.posts}>
          {post.relatedPosts.map((relatedPost, arriveIndex) => (
            <li key={relatedPost._id}>
              <CategoryPostCard post={relatedPost} arriveIndex={arriveIndex} categorySlug={post.primaryCategory.slug} />
            </li>
          ))}
        </ul>
      )}
      <PostBackLink categorySlug={post.primaryCategory.slug} categoryTitle={categoryTitle} variant='return' />
    </section>
  );
};
