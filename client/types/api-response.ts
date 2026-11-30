/** Shape of paginated list responses: `{ success, data: { data, pagination } }`. */
export interface PaginatedResponse<T> {
  data: {
    data: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}
