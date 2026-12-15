import { defineQuery } from 'next-sanity';

export const POST_BY_SLUG_QUERY = defineQuery(`
  *[
    _type == "post"
    && slug.current == $postSlug
    && primaryCategory->slug.current == $categorySlug
  ][0]{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    estimatedReadingTime,
    publishedAt,
    primaryCategory->{
      _id,
      title,
      "slug": slug.current
    },
    "audioUrl": audio.asset->url,
    youtubeUrl,
    body[]{
      _key,
      _type,
      _type == "block" => {
        style,
        listItem,
        level,
        children[]{
          _key,
          _type,
          text,
          marks
        },
        markDefs[]{
          _key,
          _type,
          href
        }
      },
      _type == "image" => {
        alt,
        caption,
        hotspot,
        crop,
        asset,
        "dimensions": asset->metadata.dimensions {
          width,
          height
        }
      },
      _type == "code" => {
        code,
        filename,
        language,
        highlightedLines
      },
      _type == "quote" => {
        text,
        attribution
      }
    },
    "relatedPosts": *[
      _type == "post"
      && primaryCategory._ref == ^.primaryCategory._ref
      && _id != ^._id
    ] | order(publishedAt desc, _id asc)[0...2]{
      _id,
      title,
      "slug": slug.current,
      coverImage { "url": asset->url, alt },
      publishedAt,
      estimatedReadingTime,
      excerpt,
      "hasAudio": defined(audio.asset._ref),
      "hasVideo": defined(youtubeUrl)
    }
  }
`);
