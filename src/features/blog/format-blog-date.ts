import type { useFormatter } from 'next-intl';

type BlogDateFormatter = ReturnType<typeof useFormatter>;

export const formatBlogPublishedAt = (format: BlogDateFormatter, publishedAt: string) =>
  format.dateTime(new Date(publishedAt), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
