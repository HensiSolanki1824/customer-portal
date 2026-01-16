import { API } from '../constants/api';

import { axiosInterceptor } from './interceptors';

/**
 * Get chat messages for a specific quote
 * @param quoteId - The quote ID to fetch messages for
 * @param params - Optional query parameters (e.g., pagination)
 * @returns Promise with the API response
 */
export const getChatMessages = async (
  quoteId: number | string,
  params?: any
) => {
  const response = await axiosInterceptor.get(
    `${API.CHAT.GET_MESSAGES}/${quoteId}/messages`,
    {
      params,
    }
  );

  return response;
};
