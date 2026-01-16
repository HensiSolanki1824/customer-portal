import { API } from '../constants/api';

import { axiosInterceptor } from './interceptors';

export const orderList = async (params: any, signal?: any) => {
  const response = await axiosInterceptor.get(API.ORDERS.LIST, {
    params,
    signal,
  });

  return response;
};

export const orderListCount = async (params: any, signal?: any) => {
  const response = await axiosInterceptor.get(API.ORDERS.LIST_COUNT, {
    params,
    signal,
  });

  return response;
};

export const getOrders = async (params: any) => {
  const response = await axiosInterceptor.get(`${API.ORDERS.GET_ORDERS}`, {
    params,
  });

  return response;
};

export const getActiveOrder = async (params: any) => {
  const response = await axiosInterceptor.post(
    `${API.ORDERS.GET_ACTIVE_ORDER}`,
    params
  );

  return response;
};

export const addTagToOrder = async (params: any) => {
  console.log('🚀 ~ addTagToOrder ~ params:', params);
  const response = {
    data: {
      message: 'Tag added successfully',
    },
  };

  return response;
};

export const getOrderById = async (id: string) => {
  const response = await axiosInterceptor.get(
    `${API.ORDERS.GET_ORDER_BY_ID}/${id}`
  );

  return response;
};

export const getToOrderDetails = async (orderId: string) => {
  const response = await axiosInterceptor.get(
    `${API.ORDERS.ORDER_FLOW_V2.GET_ORDER_DETAILS}/${orderId}`
  );

  return response;
};
