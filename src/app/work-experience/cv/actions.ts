'use server';

import { head, put } from '@vercel/blob';
import { getLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n/config';
import { generateCvMarkdown } from '@/app/work-experience/cv/generate-cv-markdown';
import { markdownToPdfBuffer } from '@/app/work-experience/cv/markdown-to-pdf';
import { buildCvBlobKey, buildCvDownloadPath } from '@/app/work-experience/cv/cv-storage';

const CV_REGEN_SECRET = process.env.CV_REGEN_SECRET;

const isValidLocale = (candidate: string): candidate is Locale => (locales as readonly string[]).includes(candidate);

// The owner forces a fresh version by passing the secret; a missing/mismatched
// token just serves the cached PDF, so visitors can never trigger regeneration.
const shouldForceRegenerate = (regenToken: string | null) => {
  return Boolean(CV_REGEN_SECRET) && regenToken === CV_REGEN_SECRET;
};

// The store is private, so its blob URL is not publicly reachable: we only check
// existence here and always hand the client the streaming download route instead.
const cvBlobExists = async (blobKey: string) => {
  try {
    await head(blobKey);
    return true;
  } catch {
    // head throws BlobNotFoundError when the object does not exist yet.
    return false;
  }
};

export async function getOrGenerateCvPdf(requestedLocale: string, regenToken: string | null) {
  try {
    const locale: Locale = isValidLocale(requestedLocale) ? requestedLocale : ((await getLocale()) as Locale);
    const blobKey = buildCvBlobKey(locale);
    const forceRegenerate = shouldForceRegenerate(regenToken);

    if (!forceRegenerate && (await cvBlobExists(blobKey))) {
      return { success: true, url: buildCvDownloadPath(locale) };
    }

    const markdown = await generateCvMarkdown({ locale });
    const pdfBuffer = await markdownToPdfBuffer(markdown);

    await put(blobKey, pdfBuffer, {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/pdf',
    });

    return { success: true, url: buildCvDownloadPath(locale) };
  } catch (error) {
    console.error('Error generating CV PDF:', error);
    return {
      success: false,
      message: 'Could not generate the CV right now. Please try again later.',
    };
  }
}
