'use client';

import { useTranslations } from 'next-intl';
import { CategoryIcon } from '@/features/blog/category/components/category-icon/category-icon';
import { categoryIconSources } from '@/features/blog/category/category.icons';
import { youtubeVideoId } from '@/features/blog/category/post/youtube-video-id';
import styles from '@/features/blog/category/post/components/post-youtube/post-youtube.module.scss';

type PostYouTubeProps = {
  youtubeUrl: string;
  title: string;
};

export const PostYouTube = ({ youtubeUrl, title }: PostYouTubeProps) => {
  const postYouTubeTranslations = useTranslations('Blog');
  const videoId = youtubeVideoId(youtubeUrl);

  return (
    <figure className={styles.video}>
      {videoId && (
        <div className={styles.frame}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
            title={title}
            allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
            allowFullScreen
          />
        </div>
      )}
      <figcaption className={styles.caption}>
        <p>{postYouTubeTranslations('postPage.youtubeCaption')}</p>
        <a href={youtubeUrl} target='_blank' rel='noreferrer'>
          {postYouTubeTranslations('postPage.watchOnYouTube')}
          <CategoryIcon src={categoryIconSources.arrowUpRight} size={16} />
        </a>
      </figcaption>
    </figure>
  );
};
