'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from '@/features/blog/category/post/components/post-code-block/post-code-block.module.scss';

type PostCodeCopyButtonProps = {
  source: string;
};

export const PostCodeCopyButton = ({ source }: PostCodeCopyButtonProps) => {
  const postCodeCopyButtonTranslations = useTranslations('Blog');
  const [isCopied, setIsCopied] = useState(false);

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <button type='button' className={styles.copy} onClick={copySource}>
      {isCopied ? postCodeCopyButtonTranslations('postPage.copied') : postCodeCopyButtonTranslations('postPage.copy')}
    </button>
  );
};
