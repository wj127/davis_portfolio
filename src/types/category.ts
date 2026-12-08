export type CategoryPostPaginationParams = {
  categoryId: string;
  cursor?: {
    lastPublishedAt?: string;
    lastId?: string | number;
  };
};
