import { expect, test } from 'vitest';
import { CategoryCard } from '@/features/blog/components/category-card/category-card';
import { render, screen } from '@/tests/client/test-utils';

test('category links keep their arrow and only show positive post counts', () => {
  const category = { _id: 'career', slug: 'career', title: 'Career' };
  const { rerender } = render(<CategoryCard category={{ ...category, postCount: 0 }} />);
  const link = screen.getByRole('link', { name: 'Career' });
  const arrow = link.querySelector('span svg');
  expect(arrow).not.toBeNull();
  expect(screen.queryByText('0 published posts')).toBeNull();

  rerender(<CategoryCard category={{ ...category, postCount: 3 }} />);
  expect(screen.getByText('3 published posts')).toBeDefined();
  expect(link.querySelector('span svg')).toBe(arrow);
});
