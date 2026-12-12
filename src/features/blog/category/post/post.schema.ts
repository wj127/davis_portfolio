import { z } from 'zod';

const postSpanSchema = z.object({
  _key: z.string(),
  _type: z.literal('span'),
  text: z.string(),
  marks: z.array(z.string()).optional(),
});

const postMarkDefinitionSchema = z.object({
  _key: z.string(),
  _type: z.literal('link'),
  href: z.string().optional(),
});

const postTextBlockSchema = z.object({
  _key: z.string(),
  _type: z.literal('block'),
  children: z.array(postSpanSchema),
  level: z.number().int().positive().optional(),
  listItem: z.enum(['bullet', 'number']).optional(),
  markDefs: z.array(postMarkDefinitionSchema).optional(),
  style: z.enum(['normal', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote']).optional(),
});

const postImageBlockSchema = z.object({
  _key: z.string(),
  _type: z.literal('image'),
  alt: z.string().nullish(),
  caption: z.string().nullish(),
  url: z.string().nullish(),
});

const postCodeBlockSchema = z.object({
  _key: z.string(),
  _type: z.literal('code'),
  code: z.string().nullish(),
  filename: z.string().nullish(),
  language: z.string().nullish(),
  highlightedLines: z.array(z.number().int()).nullish(),
});

const postQuoteBlockSchema = z.object({
  _key: z.string(),
  _type: z.literal('quote'),
  text: z.string(),
  attribution: z.string().nullish(),
});

const blogPostBlockSchema = z.discriminatedUnion('_type', [
  postTextBlockSchema,
  postImageBlockSchema,
  postCodeBlockSchema,
  postQuoteBlockSchema,
]);

const relatedPostSchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.string(),
  coverImage: z
    .object({
      url: z.string().nullish(),
      alt: z.string().nullish(),
    })
    .nullish(),
  publishedAt: z.string(),
  estimatedReadingTime: z.number(),
  excerpt: z
    .string()
    .nullish()
    .transform((excerpt) => excerpt ?? undefined),
  hasAudio: z.boolean(),
  hasVideo: z.boolean(),
});

export const BlogPostSchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  estimatedReadingTime: z.number(),
  publishedAt: z.string(),
  primaryCategory: z.object({
    _id: z.string(),
    title: z.string(),
    slug: z.string(),
  }),
  audioUrl: z.string().nullish(),
  youtubeUrl: z.string().nullish(),
  body: z.array(blogPostBlockSchema),
  relatedPosts: z.array(relatedPostSchema),
});

export type BlogPost = z.infer<typeof BlogPostSchema>;
export type BlogPostBlock = z.infer<typeof blogPostBlockSchema>;
export type PostTextBlock = z.infer<typeof postTextBlockSchema>;
export type PostImageBlock = z.infer<typeof postImageBlockSchema>;
export type PostCodeBlock = z.infer<typeof postCodeBlockSchema>;
export type PostQuoteBlock = z.infer<typeof postQuoteBlockSchema>;
export type PostSpan = z.infer<typeof postSpanSchema>;
export type PostMarkDefinition = z.infer<typeof postMarkDefinitionSchema>;
export type PostBlockStyle = NonNullable<PostTextBlock['style']>;
