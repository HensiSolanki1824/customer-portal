import { API } from '../constants/api';

import { axiosInterceptor } from './interceptors';

export const listHandlingUnit = async () => {
  const response = await axiosInterceptor.get(API.HANDLING_UNIT.LIST);

  return response;
};

export const getPricingRate = async () => {
  const response = await axiosInterceptor.get(API.CURRENCY_RATE.GET);

  return response;
};

export const listService = async (params: any) => {
  const response = await axiosInterceptor.get(API.SERVICES.GET, { params });

  return response;
};

export const listEquipmentTypes = async (params: any) => {
  const response = await axiosInterceptor.get(API.EQUIPMENT.TYPES, { params });

  return response;
};

export const listLoadboardCommodities = async (params: any) => {
  const response = await axiosInterceptor.get(API.LOADBOARD_COMMODITIES.LIST, {
    params,
  });

  return response;
};

// /**
//  * Set user online/offline status
//  * @param params - Object containing status and userId
//  */
// export const setUserStatus = async (params: {
//   status: 'online' | 'offline';
//   userId: string | number;
// }) => {
//   const response = await axiosInterceptor.post('/user/status', params);

//   return response;
// };
