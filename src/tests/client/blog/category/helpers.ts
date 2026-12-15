import type { BlogPost } from '@/features/blog/category/post/post.types';

export const post = {
  _id: 'post-1',
  title: 'The quiet power of semantic HTML',
  slug: 'semantic-html',
  excerpt: 'Better structure, fewer workarounds.',
  estimatedReadingTime: 7,
  publishedAt: '2026-09-24T00:00:00.000Z',
  primaryCategory: {
    _id: 'category-1',
    title: 'Web Development',
    slug: 'web-development',
  },
  audioUrl: 'https://cdn.sanity.io/files/audio.mp3',
  youtubeUrl: 'https://www.youtube.com/watch?v=abc123xyz89',
  body: [
    {
      _key: 'intro',
      _type: 'block',
      style: 'normal',
      children: [{ _key: 'intro-span', _type: 'span', text: 'A simple interface becomes a collection of exceptions.' }],
    },
    {
      _key: 'body-h1',
      _type: 'block',
      style: 'h1',
      children: [{ _key: 'h1-span', _type: 'span', text: 'A body heading' }],
    },
    {
      _key: 'h2',
      _type: 'block',
      style: 'h2',
      children: [{ _key: 'h2-span', _type: 'span', text: 'Start with what the element does' }],
    },
    {
      _key: 'h3',
      _type: 'block',
      style: 'h3',
      children: [{ _key: 'h3-span', _type: 'span', text: 'Give the page a useful outline' }],
    },
    {
      _key: 'h4',
      _type: 'block',
      style: 'h4',
      children: [{ _key: 'h4-span', _type: 'span', text: 'Heading four' }],
    },
    {
      _key: 'h5',
      _type: 'block',
      style: 'h5',
      children: [{ _key: 'h5-span', _type: 'span', text: 'Heading five' }],
    },
    {
      _key: 'h6',
      _type: 'block',
      style: 'h6',
      children: [{ _key: 'h6-span', _type: 'span', text: 'Heading six' }],
    },
    {
      _key: 'quote',
      _type: 'block',
      style: 'blockquote',
      children: [{ _key: 'quote-span', _type: 'span', text: 'A component is only reusable if it still works.' }],
    },
    {
      _key: 'bullet-1',
      _type: 'block',
      style: 'normal',
      listItem: 'bullet',
      children: [{ _key: 'bullet-span', _type: 'span', text: 'Use a link for navigation.' }],
    },
    {
      _key: 'image',
      _type: 'image',
      alt: 'Workbench photo',
      caption: 'The workbench.',
      width: 1600,
      height: 900,
      src: 'https://cdn.sanity.io/images/some-project/production/workbench-1600x900.jpg?w=1600&auto=format&q=75',
      srcSet:
        'https://cdn.sanity.io/images/some-project/production/workbench-1600x900.jpg?w=640&auto=format&q=75 640w, https://cdn.sanity.io/images/some-project/production/workbench-1600x900.jpg?w=960&auto=format&q=75 960w, https://cdn.sanity.io/images/some-project/production/workbench-1600x900.jpg?w=1600&auto=format&q=75 1600w',
    },
    {
      _key: 'pull-quote',
      _type: 'quote',
      text: 'A component is only reusable if it still works with the content you didn’t plan for.',
      attribution: 'A note from my workbench',
    },
    {
      _key: 'code',
      _type: 'code',
      filename: 'index.html',
      language: 'html',
      highlightedLines: [1],
      highlightedHtml:
        '<span class="line highlighted"><span style="color:var(--post-code-token-keyword)">&lt;main&gt;Notes&lt;/main&gt;</span></span>',
      code: '<main>Notes</main>',
    },
  ],
  relatedPosts: [
    {
      _id: 'post-2',
      title: 'Related post',
      slug: 'related-post',
      publishedAt: '2026-09-01T00:00:00.000Z',
      estimatedReadingTime: 4,
      excerpt: 'Another note.',
      hasAudio: false,
      hasVideo: false,
    },
  ],
} satisfies BlogPost;
