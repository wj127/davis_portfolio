export type CategoryMediumIcon = 'headphones' | 'video';

export type CategoryPost = {
  _id: string;
  title: string;
  slug: string;
  coverImage?: { url?: string | null; alt?: string | null } | null;
  publishedAt: string;
  estimatedReadingTime: number;
  excerpt?: string;
  hasAudio: boolean;
  hasVideo: boolean;
};

export type CategoryPostsPage = {
  posts: CategoryPost[];
  total: number;
  hasMore: boolean;
  nextCursor: { lastPublishedAt: string | null; lastId: string | null };
};
