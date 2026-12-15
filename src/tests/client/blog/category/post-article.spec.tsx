import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@/tests/client/test-utils';
import { PostArticle } from '@/features/blog/category/post/components/post-article/post-article';
import { post } from '@/tests/client/blog/category/helpers';

vi.mock('next/font/google', () => ({
  Bruno_Ace: () => ({ className: 'bruno-ace' }),
}));

vi.mock('@/features/blog/category/post/components/post-audio-player/post-audio-waveform-peaks', () => ({
  PostAudioWaveformPeaks: () => null,
}));

const follows = (before: HTMLElement, after: HTMLElement) =>
  Boolean(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('post article', () => {
  afterEach(() => {
    cleanup();
  });

  it('should stack the header, audio, and video before the body, with one page heading', () => {
    // Given
    render(<PostArticle post={post} />);

    // When
    const title = screen.getByRole('heading', { level: 1, name: post.title });
    const listen = screen.getByText('Listen to this article');
    const video = screen.getByTitle(post.title);
    const paragraph = screen.getByText('A simple interface becomes a collection of exceptions.');

    // Then
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(follows(title, listen)).toBe(true);
    expect(follows(listen, video)).toBe(true);
    expect(follows(video, paragraph)).toBe(true);
    expect(screen.queryByRole('button', { name: /volume/i })).toBeNull();
  });

  it('should render body h1 under the page title and keep h2 through h6', () => {
    // Given
    render(<PostArticle post={post} />);

    // Then
    expect(screen.getByRole('heading', { level: 2, name: 'A body heading' }).tagName).toBe('H2');
    expect(screen.getByRole('heading', { level: 2, name: 'Start with what the element does' }).tagName).toBe('H2');
    expect(screen.getByRole('heading', { level: 3, name: 'Give the page a useful outline' }).tagName).toBe('H3');
    expect(screen.getByRole('heading', { level: 4, name: 'Heading four' }).tagName).toBe('H4');
    expect(screen.getByRole('heading', { level: 5, name: 'Heading five' }).tagName).toBe('H5');
    expect(screen.getByRole('heading', { level: 6, name: 'Heading six' }).tagName).toBe('H6');
    expect(screen.getByText('A component is only reusable if it still works.').closest('blockquote')).not.toBeNull();
    expect(screen.getByText('Use a link for navigation.').closest('li')?.textContent).toContain(
      'Use a link for navigation.',
    );
    const workbench = screen.getByRole('img', { name: 'Workbench photo' });
    expect(workbench.getAttribute('alt')).toBe('Workbench photo');
    expect(workbench.getAttribute('width')).toBe('1600');
    expect(workbench.getAttribute('height')).toBe('900');
    expect(workbench.getAttribute('srcset')).toContain('640w');
    expect(workbench.getAttribute('srcset')).toContain('1600w');
    expect(workbench.getAttribute('sizes')).toBe('(min-width: 768px) 1120px, calc(100vw - 40px)');
    expect(document.querySelector('.highlighted')).not.toBeNull();
    expect(screen.getByText('The workbench.').tagName).toBe('FIGCAPTION');
    expect(screen.getByText('A note from my workbench').tagName).toBe('P');
    expect(
      screen
        .getByText('A component is only reusable if it still works with the content you didn’t plan for.')
        .closest('blockquote'),
    ).not.toBeNull();
    expect(screen.getByText('index.html · HTML').textContent).toBe('index.html · HTML');
  });

  it('should render a normal paragraph when list fields are null', () => {
    // Given
    const paragraphText = 'A paragraph with empty list fields.';
    render(
      <PostArticle
        post={{
          ...post,
          body: [
            {
              _key: 'null-list',
              _type: 'block',
              style: 'normal',
              listItem: null,
              level: null,
              markDefs: [{ _key: 'link', _type: 'link', href: null }],
              children: [
                { _key: 'null-span', _type: 'span', text: paragraphText, marks: null },
                { _key: 'link-span', _type: 'span', text: 'missing address', marks: ['link'] },
              ],
            },
            ...post.body,
          ],
        }}
      />,
    );

    // Then
    const paragraph = screen.getByText((content, element) => {
      const isParagraph = element?.tagName === 'P';
      return isParagraph && content.includes(paragraphText) && content.includes('missing address');
    });
    expect(paragraph.closest('li')).toBeNull();
    expect(paragraph.querySelector('a')).toBeNull();
  });

  it('should restart numbering inside a nested numbered list', () => {
    // Given
    render(
      <PostArticle
        post={{
          ...post,
          body: [
            {
              _key: 'first',
              _type: 'block',
              style: 'normal',
              listItem: 'number',
              level: 1,
              children: [{ _key: 'first-span', _type: 'span', text: 'First item' }],
            },
            {
              _key: 'nested',
              _type: 'block',
              style: 'normal',
              listItem: 'number',
              level: 2,
              children: [{ _key: 'nested-span', _type: 'span', text: 'Nested item' }],
            },
            {
              _key: 'second',
              _type: 'block',
              style: 'normal',
              listItem: 'number',
              level: 1,
              children: [{ _key: 'second-span', _type: 'span', text: 'Second item' }],
            },
          ],
        }}
      />,
    );

    // Then
    const nestedItem = screen.getByText('Nested item').closest('li');
    const secondItem = screen.getByText('Second item').closest('li');
    expect(nestedItem?.querySelector('[class*="marker"]')?.textContent).toBe('1.');
    expect(nestedItem?.parentElement?.tagName).toBe('OL');
    expect(nestedItem?.parentElement?.parentElement?.closest('li')?.textContent).toContain('First item');
    expect(secondItem?.querySelector('[class*="marker"]')?.textContent).toBe('2.');
  });

  it('should copy a code block', async () => {
    // Given
    const writeText = vi.fn<(source: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<PostArticle post={post} />);

    // When
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

    // Then
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' }).textContent).toBe('Copied'));
    expect(writeText).toHaveBeenCalledWith('<main>Notes</main>');
  });

  it('should link back to the category and show a related post', () => {
    // Given
    render(<PostArticle post={post} />);

    // Then
    const backLink = screen.getByRole('link', { name: 'Web Development' });
    const title = screen.getByRole('heading', { level: 1, name: post.title });
    expect(backLink.closest('article')).toBeNull();
    expect(follows(backLink, title)).toBe(true);
    expect(backLink.getAttribute('href')).toBe('/blog/web-development');
    expect(screen.getByRole('link', { name: 'Back to Web Development' }).getAttribute('href')).toBe(
      '/blog/web-development',
    );
    expect(screen.getByRole('heading', { name: 'Keep exploring' }).tagName).toBe('H2');
    expect(screen.getByRole('heading', { name: 'Related post' }).textContent).toBe('Related post');
  });
});
