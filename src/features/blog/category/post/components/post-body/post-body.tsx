import { Fragment, type ReactNode } from 'react';
import { PostCodeBlock } from '@/features/blog/category/post/components/post-code-block/post-code-block';
import type {
  PostBodyGroup,
  PostBodyProps,
  PostInlineTextProps,
} from '@/features/blog/category/post/components/post-body/post-body.types';
import type {
  BlogPostBlock,
  PostImageBlock,
  PostMarkDefinition,
  PostTextBlock,
} from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-body/post-body.module.scss';

// The post title is the only h1. A body block styled h1 stays one level under it.
const bodyHeadingTag = {
  h1: 'h2',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
} as const;

const isBodyHeading = (style: PostTextBlock['style']): style is keyof typeof bodyHeadingTag =>
  style === 'h1' || style === 'h2' || style === 'h3' || style === 'h4' || style === 'h5' || style === 'h6';

const wrapPostMark = (spanContent: ReactNode, mark: string, markDefs: PostMarkDefinition[] | null | undefined) => {
  if (mark === 'strong') return <strong>{spanContent}</strong>;
  if (mark === 'em') return <em>{spanContent}</em>;
  if (mark === 'code') return <code className={styles.inlineCode}>{spanContent}</code>;
  if (mark === 'underline') return <u>{spanContent}</u>;
  if (mark === 'strike-through') return <s>{spanContent}</s>;

  const markDefinition = markDefs?.find((definition) => definition._key === mark);
  if (!markDefinition?.href) return spanContent;

  const opensInNewTab = markDefinition.href.startsWith('http');
  return (
    <a
      href={markDefinition.href}
      className={styles.link}
      target={opensInNewTab ? '_blank' : undefined}
      rel={opensInNewTab ? 'noreferrer' : undefined}
    >
      {spanContent}
    </a>
  );
};

const PostInlineText = ({ block }: PostInlineTextProps) =>
  block.children.map((span) => {
    const renderedSpan = (span.marks ?? []).reduce<ReactNode>(
      (spanContent, mark) => wrapPostMark(spanContent, mark, block.markDefs),
      span.text,
    );
    return <Fragment key={span._key}>{renderedSpan}</Fragment>;
  });

const groupPostBody = (blocks: BlogPostBlock[]) => {
  const groups: PostBodyGroup[] = [];

  blocks.forEach((block) => {
    if (block._type === 'image') {
      groups.push({ kind: 'image', image: block });
      return;
    }
    if (block._type === 'code') {
      groups.push({ kind: 'code', code: block });
      return;
    }
    if (block._type === 'quote') {
      groups.push({ kind: 'quote', quote: block });
      return;
    }
    if (block.listItem) {
      const previousGroup = groups.at(-1);
      if (previousGroup?.kind === 'list' && previousGroup.listItem === block.listItem) {
        previousGroup.blocks.push(block);
        return;
      }
      groups.push({ kind: 'list', listItem: block.listItem, blocks: [block] });
      return;
    }
    groups.push({ kind: 'text', block });
  });

  return groups;
};

const listIndent = (level?: number | null) => (level && level > 1 ? { paddingLeft: (level - 1) * 16 } : undefined);

const headingClassName = {
  h1: styles.heading1,
  h2: styles.heading2,
  h3: styles.heading3,
  h4: styles.heading4,
  h5: styles.heading5,
  h6: styles.heading6,
} as const;

const renderQuote = (quoteKey: string, quoteText: ReactNode, attribution?: string | null) => (
  <blockquote key={quoteKey} className={styles.quote}>
    <p>{quoteText}</p>
    {attribution && <p className={styles.attribution}>{attribution}</p>}
  </blockquote>
);

const renderTextBlock = (block: PostTextBlock) => {
  const content = <PostInlineText block={block} />;
  if (block.style === 'blockquote') return renderQuote(block._key, content);
  if (isBodyHeading(block.style)) {
    const HeadingTag = bodyHeadingTag[block.style];
    return (
      <HeadingTag key={block._key} className={headingClassName[block.style]}>
        {content}
      </HeadingTag>
    );
  }
  return (
    <p key={block._key} className={styles.paragraph}>
      {content}
    </p>
  );
};

const postBodyImageSizes = '(min-width: 768px) 1120px, calc(100vw - 40px)';

function renderImage(image: PostImageBlock) {
  return (
    <figure key={image._key} className={styles.figure}>
      {/* next/image does not accept a srcSet, and these addresses already come from Sanity. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={postBodyImageSizes}
        width={image.width}
        height={image.height}
        alt={image.alt ?? ''}
        loading='lazy'
        decoding='async'
        className={styles.image}
      />
      {image.caption ? <figcaption className={styles.caption}>{image.caption}</figcaption> : null}
    </figure>
  );
}

export const PostBody = ({ body }: PostBodyProps) => {
  return (
    <div className={styles.body}>
      {groupPostBody(body).map((group) => {
        if (group.kind === 'text') return renderTextBlock(group.block);
        if (group.kind === 'code') return <PostCodeBlock key={group.code._key} codeBlock={group.code} />;
        if (group.kind === 'quote') return renderQuote(group.quote._key, group.quote.text, group.quote.attribution);
        if (group.kind === 'image') return renderImage(group.image);

        const ListTag = group.listItem === 'number' ? 'ol' : 'ul';
        return (
          <ListTag key={group.blocks[0]?._key} className={styles.list}>
            {group.blocks.map((block, itemIndex) => (
              <li key={block._key} className={styles.item} style={listIndent(block.level)}>
                <span className={styles.marker}>{group.listItem === 'number' ? `${itemIndex + 1}.` : '•'}</span>
                <span className={styles.itemText}>
                  <PostInlineText block={block} />
                </span>
              </li>
            ))}
          </ListTag>
        );
      })}
    </div>
  );
};
