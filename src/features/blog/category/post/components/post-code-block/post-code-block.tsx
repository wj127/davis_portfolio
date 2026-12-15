import { PostCodeCopyButton } from '@/features/blog/category/post/components/post-code-block/post-code-copy-button';
import type { PostCodeBlock as PostCodeBlockData } from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-code-block/post-code-block.module.scss';

type PostCodeBlockProps = {
  codeBlock: PostCodeBlockData;
};

const codeLabel = (filename?: string | null, language?: string | null) =>
  [filename, language?.toUpperCase()].filter((labelPart) => Boolean(labelPart)).join(' · ');

export const PostCodeBlock = ({ codeBlock }: PostCodeBlockProps) => {
  const label = codeLabel(codeBlock.filename, codeBlock.language);

  return (
    <figure className={styles.block}>
      <div className={styles.toolbar}>
        <p className={styles.label}>{label}</p>
        <PostCodeCopyButton source={codeBlock.code ?? ''} />
      </div>
      <pre className={styles.source}>
        <code dangerouslySetInnerHTML={{ __html: codeBlock.highlightedHtml }} />
      </pre>
    </figure>
  );
};
