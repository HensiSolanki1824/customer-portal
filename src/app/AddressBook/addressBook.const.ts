import i18next from 'i18next';
import * as yup from 'yup';

const t = i18next.t;

export enum AddressType {
  SHIPPER = 'shipper',
  CONSIGNEE = 'consignee',
  BOTH = 'both',
}

export interface IMapAddress {
  id?: string;
  fullAddress: string;
  city: string;
  state: string;
  country: string;
  postal: string;
  latitude: string;
  longitude: string;
  address1: string;
  stateCode: string;
  streetNumber: string;
}

export interface IAddressForm extends IMapAddress {
  id?: string;
  companyName: string;
  contact: string;
  contactName: string;
  addressType: AddressType;
  address: string;
  pickupAdditionalService: string[];
  deliveryAdditionalService: string[];
}

export interface IAddressListRow {
  id: string;
  companyName: string;
  addressType: AddressType;
  contact: string;
  contactNumber: string;
  fullAddress: string;
  contactName: string;
  pickupAdditionalService?: string[];
  deliveryAdditionalService?: string[];
  countryCode?: string;
}

export const addressTypes: any = [
  {
    typeNumber: 1,
    type: 'shipper',
    label: t('AddressBook.Shipper'),
    style: 'blue',
  },
  {
    typeNumber: 2,
    type: 'consignee',
    label: t('Common.Consignee'),
    style: 'warning',
  },
  {
    typeNumber: 3,
    type: 'both',
    label: t('Common.Both'),
    style: 'success',
  },
];

export interface Service {
  id: number;
  name: string;
  type: string;
}

export const addAddressSchema = yup.object().shape({
  id: yup.string().optional(),
  addressType: yup
    .mixed<AddressType>()
    .oneOf(Object.values(AddressType))
    .required('Address type is required'),
  companyName: yup.string().required('Name is required'),
  contactName: yup.string().required('Contact name is required'),
  contact: yup.string().required('Contact is required'),
  address: yup.string().required('Address is required'),
  pickupAdditionalService: yup
    .array()
    .of(yup.string().required())
    .transform((value) => value || [])
    .default([])
    .defined(),
  deliveryAdditionalService: yup
    .array()
    .of(yup.string().required())
    .transform((value) => value || [])
    .default([])
    .defined(),
  fullAddress: yup.string().required('Full address is required'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  country: yup.string().required('Country is required'),
  postal: yup.string().required('Postal code is required'),
  latitude: yup.string().required('Latitude is required'),
  longitude: yup.string().required('Longitude is required'),
});
