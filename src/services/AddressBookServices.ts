// import { IAddressForm } from 'src/app/AddressBook/addressBook.const';

import { API } from '../constants/api';

import { axiosInterceptor } from './interceptors';

export interface IAddressBookParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const getAddressList = async (params: IAddressBookParams) => {
  const response = await axiosInterceptor.get(API.ADDRESS_BOOK.GET, { params });

  return response;
};

export const createAddress = async (data: any) => {
  const response = await axiosInterceptor.post(API.ADDRESS_BOOK.CREATE, data);

  return response;
};

export const updateAddress = async (data: any) => {
  const response = await axiosInterceptor.put(API.ADDRESS_BOOK.UPDATE, data);

  return response;
};

export const deleteAddress = async (id: string) => {
  const response = await axiosInterceptor.delete(
    `${API.ADDRESS_BOOK.DELETE}/${id}`
  );

  return response;
};
