export interface IShipperAddress {
  address1: string;
  city: string;
  country: string;
  countryCode: string;
  fullAddress?: string;
  latitude?: string;
  longitude?: string;
  postal?: string;
  state?: string;
  stateCode?: string;
  streetNumber?: string;
  timezone?: string;
  additionalServiceIds?: number[];
}
export interface IShipperConsigneeDetailsFormData {
  id: number | null;
  expectedPickupTime: string | null;
  companyName: string;
  contactId: string;
  contactName: string;
  email: string;
  phoneNumber: string;
  shipperAddress: IShipperAddress | null;
  isWindow: boolean;
  isAppointment: boolean;
  startDateTime?: string;
  endDateTime?: string;
  shipperPickupAppointmentStatus?: string;
  carrierPickupAppointmentStatus?: string;
  pickupInstruction?: string;
  deliveryInstruction?: string;
  addressMismatch?: string; // Custom error field for address validation against quote
}
export const WINDOW_OPTIONS = [
  {
    label: 'Exact',
    value: false,
  },
  {
    label: 'Window',
    value: true,
  },
];

export const APPOINTMENT_OPTIONS = [
  {
    label: 'Appointment',
    value: false,
  },
  {
    label: 'Window',
    value: true,
  },
];

export interface IDeleteAction {
  mode: string;
  shipper: boolean;
  consignee: boolean;
  isContact: boolean;
  contactId: number | null;
}

export const INITIAL_DELETE_ACTION: IDeleteAction = {
  mode: '',
  shipper: false,
  consignee: false,
  isContact: false,
  contactId: null,
};

export const RESET_CONTACT_FIELDS = {
  contactId: '',
  contactName: '',
  email: '',
  phoneNumber: '',
};
export const RESET_FORM_FIELDS = {
  companyName: '',
  shipperAddress: null,
  contactId: '',
  contactName: '',
  email: '',
  phoneNumber: '',
  id: null,
};
