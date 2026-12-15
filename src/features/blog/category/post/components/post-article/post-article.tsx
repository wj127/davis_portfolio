import { Suspense } from 'react';
import { LagoonGlassBackground } from '@/features/blog/components/lagoon-glass-background/lagoon-glass-background';
import { PostAudioPlayer } from '@/features/blog/category/post/components/post-audio-player/post-audio-player';
import { PostAudioWaveformBars } from '@/features/blog/category/post/components/post-audio-player/post-audio-waveform-bars';
import { PostAudioWaveformPeaks } from '@/features/blog/category/post/components/post-audio-player/post-audio-waveform-peaks';
import { PostBackLink } from '@/features/blog/category/post/components/post-back-link/post-back-link';
import { PostBody } from '@/features/blog/category/post/components/post-body/post-body';
import { PostHeader } from '@/features/blog/category/post/components/post-header/post-header';
import { PostRelated } from '@/features/blog/category/post/components/post-related/post-related';
import { PostYouTube } from '@/features/blog/category/post/components/post-youtube/post-youtube';
import type { BlogPost } from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-article/post-article.module.scss';

type PostArticleProps = {
  post: BlogPost;
  codeFontClassName?: string;
};

export const PostArticle = ({ post, codeFontClassName }: PostArticleProps) => {
  const categoryTitle = post.primaryCategory.title;
  const categorySlug = post.primaryCategory.slug;

  return (
    <div className={`${styles.page} ${codeFontClassName ?? ''}`}>
      <LagoonGlassBackground />
      <div className={styles.content}>
        <div className={styles.back}>
          <PostBackLink categorySlug={categorySlug} categoryTitle={categoryTitle} variant='category' />
        </div>
        <article className={styles.article}>
          <div className={styles.glass} aria-hidden='true' />
          <PostHeader post={post} />
          {post.audioUrl && (
            <PostAudioPlayer src={post.audioUrl}>
              <Suspense fallback={<PostAudioWaveformBars variant='skeleton' />}>
                <PostAudioWaveformPeaks src={post.audioUrl} />
              </Suspense>
            </PostAudioPlayer>
          )}
          {post.youtubeUrl && <PostYouTube youtubeUrl={post.youtubeUrl} title={post.title} />}
          <PostBody body={post.body} />
        </article>
        <PostRelated post={post} />
      </div>
    </div>
  );
};
