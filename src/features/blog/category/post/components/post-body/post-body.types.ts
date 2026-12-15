import type {
  BlogPostBlock,
  PostCodeBlock,
  PostImageBlock,
  PostQuoteBlock,
  PostTextBlock,
} from '@/features/blog/category/post/post.types';

export type PostBodyProps = {
  body: BlogPostBlock[];
};

export type PostInlineTextProps = {
  block: PostTextBlock;
};

export type NestedListItem = {
  block: PostTextBlock;
  children: NestedListItem[];
};

export type PostBodyGroup =
  | { kind: 'text'; block: PostTextBlock }
  | { kind: 'list'; listItem: 'bullet' | 'number'; blocks: PostTextBlock[] }
  | { kind: 'image'; image: PostImageBlock }
  | { kind: 'code'; code: PostCodeBlock }
  | { kind: 'quote'; quote: PostQuoteBlock };
