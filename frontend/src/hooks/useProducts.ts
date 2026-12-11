import { keepPreviousData, useQuery } from '@tanstack/react-query';
import api from '@/api/axios-config';
import { ListResponse, Product } from '@/types';

/**
 * Query params understood by the backend's ApiFeatures:
 *   keyword, sort, page, limit, fields, any model field (e.g. category=<id>)
 *   and range filters like 'price[gte]': 25, 'ratingsAverage[gte]': 4
 */
export type ProductQuery = Record<string, string | number | undefined>;

export const useProducts = (params: ProductQuery = {}) => {
  // Drop empty values so they don't become `?category=` filters on the server
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  );

  return useQuery({
    queryKey: ['products', cleanParams],
    queryFn: async () => {
      const response = await api.get<ListResponse<Product>>('/products', { params: cleanParams });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const response = await api.get<{ data: Product }>(`/products/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};
