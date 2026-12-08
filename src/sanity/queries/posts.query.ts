import { defineQuery } from 'next-sanity';

export const POSTS_BY_CATEGORY_QUERY = defineQuery(`
    {
        "posts": *[
            _type == "post"
            && primaryCategory._ref == $categoryId
            && (($lastPublishedAt == null || publishedAt < $lastPublishedAt)
            || (publishedAt == $lastPublishedAt && _id > $lastId)
        )] | order(publishedAt desc, _id asc)[0...7] {
            _id,
            title,
            "slug": slug.current,
            coverImage { "url": asset->url, alt },
            publishedAt,
            estimatedReadingTime,
            excerpt,
            "hasAudio": defined(audio.asset._ref),
            "hasVideo": defined(youtubeUrl)
        },
        "total": count(*[_type == "post" && primaryCategory._ref == $categoryId])
    }
`);
