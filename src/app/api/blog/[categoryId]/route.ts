import { getCategoryPosts } from '@/features/blog/category/category.data';
import type { NextRequest } from 'next/server';

type CategoryPostsRouteParams = { params: Promise<{ categoryId: string }> };

const validationErrorMessages = [
  'Category ID is required',
  'Both lastPublishedAt and lastId are required for pagination',
];

const errorResponse = (error: unknown) => {
  if (!(error instanceof Error)) {
    return Response.json({ error: 'An unknown error occurred' }, { status: 500 });
  }

  const status = validationErrorMessages.some((message) => error.message.includes(message)) ? 400 : 500;

  return Response.json({ error: error.message }, { status });
};

export async function GET(request: NextRequest, { params }: CategoryPostsRouteParams) {
  const { categoryId } = (await params) ?? {};
  if (!categoryId) return Response.json({ error: 'Category ID is required' }, { status: 400 });
  const lastPublishedAt = request.nextUrl.searchParams.get('lastPublishedAt') ?? undefined;
  const lastId = request.nextUrl.searchParams.get('lastId') ?? undefined;

  try {
    const categoryPosts = await getCategoryPosts(categoryId, { lastPublishedAt, lastId });
    return Response.json({ categoryPosts });
  } catch (error) {
    return errorResponse(error);
  }
}
