import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios-config';
import { Category, ListResponse, SubCategory } from '@/types';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get<ListResponse<Category>>('/categories');
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useSubCategories = (categoryId: string) => {
  return useQuery({
    queryKey: ['subcategories', categoryId],
    queryFn: async () => {
      const response = await api.get<ListResponse<SubCategory>>(
        `/categories/${categoryId}/subcategories`
      );
      return response.data.data;
    },
    enabled: !!categoryId,
  });
};
