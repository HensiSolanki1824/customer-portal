import { initialNbaLoadingStates } from 'src/redux/orders.slice';

import { OrderKeysType } from './order.const';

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
  streetNumber?: string | null;
}
export interface IDimensionProps {
  handlingUnit: number | string | undefined;
  handlingUnitNo: number | string | undefined;
  length: number | string | undefined;
  width: number | string | undefined;
  height: number | string | undefined;
  weight: number | string | undefined;
  totalWeight: number | string | undefined;
  freightClass: number | string | undefined;
  refNumber: number | string | undefined;
  isStack: boolean | string | undefined;
  itemClassForDayross: number | undefined;
  description: string | string | undefined;
}
export interface IOrderProps {
  handleClose: () => void;
  modalType: any;
  recentItems: any[];
  isRecentOrdersLoading?: boolean;
  isRecentCustomersLoading?: boolean;
  setIsRecentCustomersLoading?: any;
}

export interface IOrderForm {
  customerMasterId: number;
}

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
  streetNumber?: string | null;
  timezone?: string;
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

export interface IDimensionProps {
  handlingUnit: number | string | undefined;
  handlingUnitNo: number | string | undefined;
  length: number | string | undefined;
  width: number | string | undefined;
  height: number | string | undefined;
  weight: number | string | undefined;
  totalWeight: number | string | undefined;
  freightClass: number | string | undefined;
  refNumber: number | string | undefined;
  isStack: boolean | string | undefined;
  itemClassForDayross: number | undefined;
  description: string | string | undefined;
  unitPrice: number | string | undefined;
  unitPriceCurrency: string | undefined;
}

export type AppointmentProps = {
  title: string;
  description: string;
  mode: string;
  field: string;
  status?: any;
  dateFieldName?: any;
  timeFieldName?: any;
};

export interface IOrderProps {
  handleClose: () => void;
  modalType: any;
  recentItems: any[];
  isRecentOrdersLoading?: boolean;
  isRecentCustomersLoading?: boolean;
  setIsRecentCustomersLoading?: any;
}

export interface IOrderForm {
  customerMasterId: number;
}

export interface IOrderSliceInitialState {
  loading: boolean;
  error: any;
  orderDetailsData: any;
  orderParticipants: any[];
  orderLegActiveTab: {
    tabValue: string;
    isMaster: boolean;
  };
  params: {
    isModalOpenType: string | null;
  };
  isOrderServiceLoading: boolean;
  nbaLoadingStates: typeof initialNbaLoadingStates;
  isShipperServicesChangeConfirmed: boolean;
  isConsigneeServicesChangeConfirmed: boolean;
  isAdditionalServicesChangeConfirmed: boolean;
}

export interface IOrderListSliceInitialState {
  orderListParams: {
    search: string;
    sortType: string;
    sortField: string;
    page: number;
    limit: number;
    team: string;
    member: string;
    customer: string;
    shipper: string;
    consignee: string;
    statusFilter: string;
    startDate: Date | null | string;
    endDate: Date | null | string;
    activeTab: string;
  };
  activeTab: string;
  tabsData: any[];
  isFetchedTabs: boolean;
}

export interface ICustomerPricingFormData {
  customerId: number | null;
  divisionId: number | null;
  customerBillingAccountId: number | null;
  baseSalePrice: number | null;
  totalSalePrice: number | null;
  currency: string;
  fuel: number | null;
  isFuelPercentage: boolean;
  fuelPercentage: number | null;
  additionalCharges: Array<{
    id?: number;
    charge: null | number | string;
    otherCharge: null | string;
    price: null | number;
    isOtherCharge?: boolean;
  }>;
}

export interface IShipperDetails {
  shipperId: number | null;
  shipperCompanyName: string | null;
  shipperFullAddress: string;
  shipperAddress1: string;
  shipperStreetNumber: string | null;
  shipperCity: string | null;
  shipperState: string | null;
  shipperStateCode: string;
  shipperCountry: string;
  shipperCountryCode: string;
  shipperPostal: string;
  shipperLatitude: string;
  shipperLongitude: string;
  shipperTimeZone: string;
  shipperContactId: number | null;
  shipperContactName: string | null;
  shipperContactNumber: string | null;
  shipperEmail: string | null;
  expectedPickupTime: string;
  startDateTime: string | null;
  endDateTime: string | null;
  isWindow: boolean;
  isAppointment: boolean;
  timezone: string | null;
  shipperAppointmentStatus: string | null;
  carrierAppointmentStatus: string | null;
}
export interface IConsigneeDetails {
  consigneeId: number | null;
  consigneeCompanyName: string | null;
  consigneeFullAddress: string | null;
  consigneeAddress1: string | null;
  consigneeStreetNumber: string | null;
  consigneeCity: string | null;
  consigneeState: string | null;
  consigneeStateCode: string | null;
  consigneeCountry: string | null;
  consigneeCountryCode: string | null;
  consigneePostal: string | null;
  consigneeLatitude: string | null;
  consigneeLongitude: string | null;
  consigneeTimeZone: string | null;
  consigneeContactId: number | null;
  consigneeContactName: string | null;
  consigneeContactNumber: string | null;
  consigneeEmail: string | null;
  expectedPickupTime: string | null;
  startDateTime: string | null;
  endDateTime: string | null;
  isWindow: boolean;
  isAppointment: boolean;
  timezone: string | null;
  consigneeAppointmentStatus: string | null;
  carrierAppointmentStatus: string | null;
}
export interface IOrderStepDetails {
  orderType: string | null;
  equipmentType: string | null;
  equipmentTypeFullName: string | null;
  poNumber: string | null;
  refNumber: string | null;
  pickupNumber: string | null;
  deliveryNumber: string | null;
  commodity: string | null;
  declaredValue: string | null;
  declaredValueUnit: string | null;
  specialNotes: string | null;
}
export interface IAdditionalServices {
  serviceId: number[] | null;
  dangerousGoods: boolean | null;
  dangerGoodsType: string | null;
  description: string | null;
  emergencyContactExt: string | null;
  emergencyContactName: string | null;
  emergencyContactNumber: string | null;
  goodsClass: string | null;
  inbond: boolean | null;
  inbondType: string | null;
  inbondName: string | null;
  inbondAddress: string | null;
  inbondContactMethod: string | null;
  inbondContactValue: string | null;
  unitedNationsNumber: string | null;
  emergencyEapnbr: string | null;
  limitedAccess: boolean | null;
  limitedAccessType: string | null;
  limitedAccessOther: string | null;
  packagingGroup: string | null;
}
export interface IDimension {
  id: number | null;
  handlingUnit: number | string | undefined;
  handlingUnitNo: number | string | undefined;
  weight: number | string | undefined;
  width: number | string | undefined;
  height: number | string | undefined;
  totalWeight: number | string | undefined;
  isStack: boolean | string | undefined;
  weightMeasurement: string | null;
  lengthMeasurement: string | null;
  description: string | undefined;
  freightClass: number | string | undefined;
  itemClassForDayross: number | string | undefined;
  unitPrice: number | string | undefined;
  length: number | string | undefined;
  unitPriceCurrency: string | undefined;
  isFDARegulated: boolean | undefined;
}
export interface IOrderDimensions {
  weightMeasurement: string | null;
  lengthMeasurement: string | null;
  totalWeight: number | null;
  linearFootage: number | null;
  dimensions: IDimension[];
  serviceId: number[] | null;
  servicesData: any[] | null;
  additionalServices: IAdditionalServices;
}
export interface ICarrierDetails {
  carrierId?: any;
  carrierName?: string | null;
  payableAccountType?: string | null;
  totalCost?: number | null;
  totalMargin?: number | null;
  primaryContactId?: number | null;
  shipperContactId: number | null;
  consigneeContactId: number | null;
  primaryContactName?: string;
  primaryContactTitle?: string;
  primaryContactEmail?: string;
  primaryContactPhone?: string;
  shipperContactName?: string;
  shipperContactEmail?: string;
  shipperContactPhone?: string;
  consigneeContactName?: string;
  consigneeContactEmail?: string;
  consigneeContactPhone?: string;
}
export interface IOrderInfo {
  draftOrderId: string | null;
  customerPricingDetails: ICustomerPricingFormData;
  shipperDetails: IShipperDetails;
  consigneeDetails: IConsigneeDetails;
  orderStepDetails: IOrderStepDetails;
  brokerDetails: any;
  dimensionsDetails: IOrderDimensions;
  carrierDetails: ICarrierDetails;
}

export interface ICreateOrderData {
  orderInfo: IOrderInfo | null;
  currentStep: OrderKeysType;
  isDraft: boolean;
  orderIsFromQuote: any;
  completedSteps?: string[];
  draftOrderLegId: number | null;
  isDraftSaving?: boolean;
}

export interface ICreateOrderSliceInitialState {
  loading: boolean;
  error: any;
  data: ICreateOrderData;
  customerDropdownOptions: {
    recentCustomerList: any[];
    searchCustomerList: any[];
    divisionList: any[];
    billingAccountList: any[];
  };
  shipperContacts: {
    recentShipperContacts: any[];
    searchShipperContacts: any[];
  };
  consigneeContacts: {
    recentConsigneeContacts: any[];
    searchConsigneeContacts: any[];
  };
  brokerList: any[];
}

export const initialDraftOrder: IOrderInfo = {
  draftOrderId: '',
  customerPricingDetails: {
    customerId: null,
    divisionId: null,
    customerBillingAccountId: null,
    totalSalePrice: null,
    currency: '',
    fuel: null,
    isFuelPercentage: false,
    fuelPercentage: null,
    baseSalePrice: null,
    additionalCharges: [],
  },
  shipperDetails: {
    shipperId: null,
    shipperCompanyName: '',
    shipperFullAddress: '',
    shipperAddress1: '',
    shipperStreetNumber: '',
    shipperCity: '',
    shipperState: '',
    shipperStateCode: '',
    shipperCountry: '',
    shipperCountryCode: '',
    shipperPostal: '',
    shipperLatitude: '',
    shipperLongitude: '',
    shipperTimeZone: '',
    shipperContactId: null,
    shipperContactName: '',
    shipperContactNumber: '',
    shipperEmail: '',
    expectedPickupTime: '',
    startDateTime: '',
    endDateTime: '',
    isWindow: false,
    isAppointment: false,
    timezone: '',
    shipperAppointmentStatus: '',
    carrierAppointmentStatus: '',
  },
  consigneeDetails: {
    consigneeId: null,
    consigneeCompanyName: null,
    consigneeFullAddress: null,
    consigneeAddress1: null,
    consigneeStreetNumber: null,
    consigneeCity: null,
    consigneeState: null,
    consigneeStateCode: null,
    consigneeCountry: null,
    consigneeCountryCode: null,
    consigneePostal: null,
    consigneeLatitude: null,
    consigneeLongitude: null,
    consigneeTimeZone: null,
    consigneeContactId: null,
    consigneeContactName: null,
    consigneeContactNumber: null,
    consigneeEmail: null,
    expectedPickupTime: null,
    startDateTime: null,
    endDateTime: null,
    isWindow: false,
    isAppointment: false,
    timezone: null,
    consigneeAppointmentStatus: '',
    carrierAppointmentStatus: '',
  },
  orderStepDetails: {
    orderType: 'ltl',
    equipmentType: null,
    equipmentTypeFullName: '',
    poNumber: null,
    refNumber: null,
    pickupNumber: null,
    deliveryNumber: null,
    commodity: null,
    declaredValue: null,
    declaredValueUnit: null,
    specialNotes: null,
  },
  dimensionsDetails: {
    weightMeasurement: 'lbs',
    lengthMeasurement: 'in',
    totalWeight: null,
    linearFootage: null,
    dimensions: [],
    serviceId: [],
    servicesData: [],
    additionalServices: {
      serviceId: [],
      dangerousGoods: false,
      dangerGoodsType: '',
      description: '',
      emergencyContactExt: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      goodsClass: '',
      inbond: false,
      inbondType: '',
      inbondName: '',
      inbondAddress: '',
      inbondContactMethod: '',
      inbondContactValue: '',
      unitedNationsNumber: '',
      emergencyEapnbr: '',
      limitedAccess: false,
      limitedAccessType: '',
      limitedAccessOther: '',
      packagingGroup: '',
    },
  },
  brokerDetails: {
    customsBrokerId: null,
    customsBrokerCompanyName: null,
    customsBrokerAddress: {
      fullAddress: null,
      address1: null,
      city: null,
      state: null,
      country: null,
      postal: null,
      latitude: null,
      longitude: null,
      stateCode: null,
      countryCode: null,
    },
  },
  carrierDetails: {
    carrierId: undefined,
    carrierName: undefined,
    payableAccountType: 'CAD',
    totalCost: null,
    totalMargin: null,
    primaryContactId: null,
    shipperContactId: null,
    consigneeContactId: null,
    primaryContactName: '',
    primaryContactTitle: '',
    primaryContactEmail: '',
    primaryContactPhone: '',
    shipperContactName: '',
    shipperContactEmail: '',
    shipperContactPhone: '',
    consigneeContactName: '',
    consigneeContactEmail: '',
    consigneeContactPhone: '',
  },
};
