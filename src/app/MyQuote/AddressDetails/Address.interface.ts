import { initConsigneeAddress, initShipperAddress } from './Address.const';

export interface IMapAddress {
  fullAddress: string;
  address1: string;
  city: string;
  state: string;
  country: string;
  postal: string;
  latitude: string;
  longitude: string;
  stateCode: string;
  countryCode: string;
  companyName?: string;
  streetNumber?: string | null;
}

export interface IFormData {
  [key: string]: any;
  customerMasterId: any;
  shipperId: number | null;
  shipperCompanyName: string;
  shipperAddress: IMapAddress;
  pickupDate: any;
  consigneeId: number | null;
  consigneeCompanyName: string;
  consigneeAddress: IMapAddress;
}

export const initEditButtonDisabled = {
  shipper: true,
  consignee: true,
};

export interface IAddressInitFormData {
  shipperAddress: IMapAddress;
  consigneeAddress: IMapAddress;
}

export const addressInitFormData: IAddressInitFormData = {
  shipperAddress: initShipperAddress,
  consigneeAddress: initConsigneeAddress,
};
