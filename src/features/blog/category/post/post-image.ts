import { urlForImage } from '@/sanity/image';
import type { PostImageBlock, PostImageQuery } from '@/features/blog/category/post/post.schema';

const postImageWidths = [640, 960, 1280, 1600];
const postImageQuality = 75;

const croppedSize = (image: PostImageQuery) => {
  const dimensions = image.dimensions;
  if (!dimensions) return null;

  const cropLeft = image.crop?.left ?? 0;
  const cropRight = image.crop?.right ?? 0;
  const cropTop = image.crop?.top ?? 0;
  const cropBottom = image.crop?.bottom ?? 0;
  const width = Math.round(dimensions.width * (1 - cropLeft - cropRight));
  const height = Math.round(dimensions.height * (1 - cropTop - cropBottom));
  if (width < 1 || height < 1) return null;

  return { width, height };
};

const imageAddress = (image: PostImageQuery, width: number) => {
  const assetRef = image.asset?._ref;
  if (!assetRef) return null;

  return urlForImage({
    _type: 'image',
    asset: { _type: 'reference', _ref: assetRef },
    crop: image.crop ?? undefined,
    hotspot: image.hotspot ?? undefined,
  })
    .width(width)
    .auto('format')
    .quality(postImageQuality)
    .url();
};

export const presentPostImage = (image: PostImageQuery): PostImageBlock | null => {
  const size = croppedSize(image);
  if (!size) return null;

  const widths = [...postImageWidths.filter((candidateWidth) => candidateWidth < size.width), size.width];
  const sources = widths.flatMap((candidateWidth) => {
    const address = imageAddress(image, candidateWidth);
    return address ? [{ address, candidateWidth }] : [];
  });
  const largest = sources.at(-1);
  if (!largest) return null;

  return {
    _key: image._key,
    _type: 'image',
    alt: image.alt,
    caption: image.caption,
    width: size.width,
    height: size.height,
    src: largest.address,
    srcSet: sources.map((source) => `${source.address} ${source.candidateWidth}w`).join(', '),
  };
};
