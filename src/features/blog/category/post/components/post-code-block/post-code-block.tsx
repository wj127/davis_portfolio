'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { PostCodeBlock as PostCodeBlockData } from '@/features/blog/category/post/post.types';
import styles from '@/features/blog/category/post/components/post-code-block/post-code-block.module.scss';

type PostCodeBlockProps = {
  codeBlock: PostCodeBlockData;
};

const codeLabel = (filename?: string | null, language?: string | null) =>
  [filename, language?.toUpperCase()].filter((labelPart) => Boolean(labelPart)).join(' · ');

export const PostCodeBlock = ({ codeBlock }: PostCodeBlockProps) => {
  const postCodeBlockTranslations = useTranslations('Blog');
  const [isCopied, setIsCopied] = useState(false);
  const source = codeBlock.code ?? '';
  const label = codeLabel(codeBlock.filename, codeBlock.language);

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <figure className={styles.block}>
      <div className={styles.toolbar}>
        <p className={styles.label}>{label}</p>
        <button type='button' className={styles.copy} onClick={copySource}>
          {isCopied ? postCodeBlockTranslations('postPage.copied') : postCodeBlockTranslations('postPage.copy')}
        </button>
      </div>
      <pre className={styles.source}>
        <code>{source}</code>
      </pre>
    </figure>
  );
};
