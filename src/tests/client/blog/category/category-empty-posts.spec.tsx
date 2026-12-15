import { expect, test } from 'vitest';
import { CategoryEmptyPosts } from '@/features/blog/category/components/category-empty-posts/category-empty-posts';
import { render, screen } from '@/tests/client/test-utils';

test('renders the empty category message when there are no posts', () => {
  render(<CategoryEmptyPosts publishedCount={0} />);

  expect(screen.getByText('No posts yet')).toBeDefined();
  expect(screen.getByText('Nothing in this category yet. I’m still writing these notes.')).toBeDefined();
  expect(screen.getByRole('link', { name: 'All categories' }).getAttribute('href')).toBe('/blog');
  expect(screen.getByText('0 published posts')).toBeDefined();
});
