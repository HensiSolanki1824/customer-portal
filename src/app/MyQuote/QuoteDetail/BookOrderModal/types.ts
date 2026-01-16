export interface IAddress {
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

export interface IContact {
  id: string | null;
  name: string;
  phone: string;
  email: string;
}

export interface IDimension {
  id: number | null;
  handlingUnit: string | null;
  handlingUnitNo: number;
  weight: number;
  itemLength: number;
  width: number;
  height: number;
  totalWeight: number;
  freightClass: number;
  isCommodity: boolean;
  isStack: boolean;
  weightMeasurement: string;
  commodityId: string | null;
  commodityName: string | null;
  sub: string | null;
  description: string | null;
}

export interface ShipperData {
  id: string | null;
  companyName: string;
  address: IAddress;
  contact: IContact;
  services: number[];
}

export interface ConsigneeData {
  id: string | null;
  companyName: string;
  address: IAddress;
  contact: IContact;
  services: number[];
}

export interface PickupDeliveryTime {
  date: Date | string | null;
  time: string;
  startTime: string;
  endTime: string;
  isWindow: boolean;
}

export interface OrderDetails {
  classification: 'ltl' | 'ftl';
  urgency: 'live' | 'qfr';
  totalWeight: string;
  linearFootage: string;
  primaryEquipmentType: string[];
  secondaryEquipmentTypes: string[];
  commercialValue: string;
  declaredValueUnit: 'CAD' | 'USD';
  isInsureLoad: boolean;
  specialInstructions: string;
}

// Step-specific interfaces for better organization
export interface ShipperDetailsData {
  id: number | null;
  companyName: string;
  address: {
    fullAddress: string;
    address1: string;
    streetNumber: string | null;
    city: string;
    state: string;
    stateCode: string;
    country: string;
    countryCode: string;
    postal: string;
    latitude: string;
    longitude: string;
  };
  contact: {
    id?: number;
    name: string;
    phoneNumber: string;
    email: string;
  };
  pickup: {
    date: string;
    time?: string;
    startTime?: string;
    endTime?: string;
    isWindow?: boolean;
  };
  services: number[];
}

export interface ConsigneeDetailsData {
  id: number | null;
  companyName: string;
  address: {
    fullAddress: string;
    address1: string;
    streetNumber: string | null;
    city: string;
    state: string;
    stateCode: string;
    country: string;
    countryCode: string;
    postal: string;
    latitude: string;
    longitude: string;
  };
  contact: {
    id?: number;
    name: string;
    phoneNumber: string;
    email: string;
  };
  delivery: {
    date?: string;
    time?: string;
    startTime?: string;
    endTime?: string;
    isWindow?: boolean;
  };
}

export interface OrderDetailsData {
  classification: 'ltl' | 'ftl';
  urgency: 'live' | 'qfr';
  equipment: {
    primary: {
      type: string;
      fullName?: string;
    };
    secondary: {
      types: string;
      fullNames?: string;
    };
  };
  specifications: {
    linearFootage: string;
    totalWeight: string;
    weightMeasurement: string;
    lengthMeasurement: string;
  };
  insurance: {
    commercialValue: string;
    currencyType: 'CAD' | 'USD';
    commodity?: string;
  };
  services: number[];
  dimensions: IDimension[];
}

export interface ReviewDetailsData {
  acceptTerms: boolean;
  additionalNotes: string;
}

export interface BookOrderFormData {
  // Basic Info
  id?: number;
  code?: string;
  customerMasterId?: number;
  contactId?: number;

  // Step 1: Shipper Details (Nested structure)
  shipperDetails: ShipperDetailsData;

  // Step 2: Consignee Details (Nested structure)
  consigneeDetails: ConsigneeDetailsData;

  // Step 3: Order Details (Nested structure)
  orderDetails: OrderDetailsData;

  // Step 4: Review & Finalize (Nested structure)
  reviewDetails: ReviewDetailsData;

  // Legacy fields for backward compatibility (will be removed after full migration)
  // Step 1: Shipper Details (Flat structure) - DEPRECATED
  shipperId?: number | null;
  shipperCompanyName?: string;
  shipperFullAddress?: string;
  shipperAddress1?: string;
  shipperStreetNumber?: string | null;
  shipperCity?: string;
  shipperState?: string;
  shipperStateCode?: string;
  shipperCountry?: string;
  shipperCountryCode?: string;
  shipperPostal?: string;
  shipperLatitude?: string;
  shipperLongitude?: string;
  shipperName?: string | null;
  shipperPhoneNumber?: string | null;
  shipperEmail?: string | null;

  // Pickup Time - DEPRECATED
  pickupDate?: string;
  pickupTime?: string;
  pickupStartTime?: string;
  pickupEndTime?: string;
  pickupIsWindow?: boolean;

  // Step 2: Consignee Details (Flat structure) - DEPRECATED
  consigneeId?: number | null;
  consigneeCompanyName?: string;
  consigneeFullAddress?: string;
  consigneeAddress1?: string;
  consigneeStreetNumber?: string | null;
  consigneeCity?: string;
  consigneeState?: string;
  consigneeStateCode?: string;
  consigneeCountry?: string;
  consigneeCountryCode?: string;
  consigneePostal?: string;
  consigneeLatitude?: string;
  consigneeLongitude?: string;
  consigneeName?: string | null;
  consigneePhoneNumber?: string | null;
  consigneeEmail?: string | null;

  // Delivery Time - DEPRECATED
  deliveryDate?: string;
  deliveryTime?: string;
  deliveryStartTime?: string;
  deliveryEndTime?: string;
  deliveryIsWindow?: boolean;

  // Step 3: Order Details (Flat structure) - DEPRECATED
  classification?: 'ltl' | 'ftl';
  urgency?: 'live' | 'qfr';
  primaryEquipmentType?: string;
  primaryEquipmentTypeFullName?: string;
  secondaryEquipmentTypes?: string;
  secondaryEquipmentTypeFullNames?: string;
  linearFootage?: string;
  totalWeight?: string;
  insuranceCommercialValue?: string;
  insuranceCurrencyType?: 'CAD' | 'USD';
  insuranceCommodity?: string;

  // Services - DEPRECATED
  selectedServices?: number[];

  // Dimensions - DEPRECATED
  dimensions?: IDimension[];
  weightMeasurement?: string;
  lengthMeasurement?: string;

  // Step 4: Review & Finalize - DEPRECATED
  acceptTerms?: boolean;
  additionalNotes?: string;
}

// Legacy flat structure interfaces for backward compatibility during migration
export interface LegacyBookOrderFormData {
  // Step 3: Order Details
  classification: 'ltl' | 'ftl';
  urgency: 'live' | 'qfr';
  primaryEquipmentType: string;
  primaryEquipmentTypeFullName?: string;
  secondaryEquipmentTypes: string;
  secondaryEquipmentTypeFullNames?: string;
  linearFootage: string;
  totalWeight: string;
  insuranceCommercialValue: string;
  insuranceCurrencyType: 'CAD' | 'USD';
  insuranceCommodity?: string;

  // Services
  selectedServices: number[];

  // Dimensions
  dimensions: IDimension[];
  weightMeasurement: string;
  lengthMeasurement: string;

  // Step 4: Review & Finalize
  acceptTerms: boolean;
  additionalNotes: string;
}

export interface ValidationState {
  // Step 1 Validation (Flat structure)
  shipperId: boolean;
  shipperCompanyName: boolean;
  shipperFullAddress: boolean;
  shipperCity: boolean;
  shipperState: boolean;
  shipperPostal: boolean;
  shipperName: boolean;
  shipperPhoneNumber: boolean;
  shipperPhoneNumberError: boolean;
  shipperEmail: boolean;
  pickupDate: boolean;
  pickupTime: boolean;
  pickupStartTime: boolean;
  pickupEndTime: boolean;

  // Step 2 Validation (Flat structure)
  consigneeId: boolean;
  consigneeCompanyName: boolean;
  consigneeFullAddress: boolean;
  consigneeCity: boolean;
  consigneeState: boolean;
  consigneePostal: boolean;
  consigneeName: boolean;
  consigneePhoneNumber: boolean;
  consigneePhoneNumberError: boolean;
  consigneeEmail: boolean;
  deliveryDate: boolean;
  deliveryTime: boolean;
  deliveryStartTime: boolean;
  deliveryEndTime: boolean;
  deliveryIsWindow: boolean;

  // Step 3 Validation
  classification: boolean;
  urgency: boolean;
  totalWeight: boolean;
  linearFootage: boolean;
  primaryEquipmentType: boolean;
  insuranceCommercialValue: boolean;

  // Dimensions Validation
  dimensions: boolean[];

  // Step 4 Validation
  acceptTerms: boolean;
}

export interface BookOrderStepProps {
  formData: BookOrderFormData;
  onFormDataChange?: (data: Partial<BookOrderFormData>) => void;
  validationErrors?: Partial<ValidationState>;
  onValidationChange?: (validation: Partial<ValidationState>) => void;
  serviceTypes?: any;
  isServiceLoading?: boolean;
  setIsShowAdditionalServiceInfoModal?: (isShow: boolean) => void;
  // shipperOptions?: any;
  consigneeOptions?: any;
  isShipperActivityLoading?: boolean;
  isShipperLoading?: boolean;
  isConsigneeLoading?: boolean;
  isLoading?: boolean;
  handleActionType?: any;
  saveShipperDetails?: any;
  saveConsigneeDetails?: any;
  isShipperBtnDisable?: boolean;
  isConsigneeBtnDisable?: boolean;
  isEditButtonDisabled?: any;
  setSearchShipper?: any;
  setSearchConsignee?: any;
  selectedShipperOption?: any;
  selectedConsigneeOption?: any;
  handleSelectChange?: any;
  handleDateChange?: any;
  appearance?: any;
  browserTimezone?: any;
  selectedServices?: number[];
  onServiceChange?: (services: number[]) => void;
  primaryEquipmentTypes?: any;
  isPrimaryEquipmentLoading?: boolean;
  secondaryEquipmentTypes?: any;
  isSecondaryEquipmentLoading?: boolean;
  handlingUnitOptions?: any[];
  isHandlingUnitLoading?: boolean;
  currentItem?: any;
  setCurrentItem?: (item: any) => void;
  setIsShowVisualUnit?: (show: boolean) => void;
  validateMeasurement?: any;
  totalCost?: string | number | null;
  estimatedTransitTime?: string | null;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface AddressInputChangeEvent {
  address: string;
  placeId?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export const initBookOrderFormData: BookOrderFormData = {
  // Basic Info
  id: 0,
  code: '',
  customerMasterId: 0,
  contactId: 1,

  // Step 1: Shipper Details (Nested structure)
  shipperDetails: {
    id: null,
    companyName: '',
    address: {
      fullAddress: '',
      address1: '',
      streetNumber: null,
      city: '',
      state: '',
      stateCode: '',
      country: '',
      countryCode: '',
      postal: '',
      latitude: '',
      longitude: '',
    },
    contact: {
      id: undefined,
      name: '',
      phoneNumber: '',
      email: '',
    },
    pickup: {
      date: new Date().toISOString(),
      time: '',
      startTime: '',
      endTime: '',
      isWindow: false,
    },
    services: [],
  },

  // Step 2: Consignee Details (Nested structure)
  consigneeDetails: {
    id: null,
    companyName: '',
    address: {
      fullAddress: '',
      address1: '',
      streetNumber: null,
      city: '',
      state: '',
      stateCode: '',
      country: '',
      countryCode: '',
      postal: '',
      latitude: '',
      longitude: '',
    },
    contact: {
      id: undefined,
      name: '',
      phoneNumber: '',
      email: '',
    },
    delivery: {
      date: new Date().toISOString(),
      time: '',
      startTime: '',
      endTime: '',
      isWindow: false,
    },
  },

  // Step 3: Order Details (Nested structure)
  orderDetails: {
    classification: 'ltl',
    urgency: 'live',
    equipment: {
      primary: {
        type: '',
        fullName: '',
      },
      secondary: {
        types: '',
        fullNames: '',
      },
    },
    specifications: {
      linearFootage: '',
      totalWeight: '',
      weightMeasurement: 'LBS',
      lengthMeasurement: 'FOOT',
    },
    insurance: {
      commercialValue: '',
      currencyType: 'CAD',
      commodity: '',
    },
    services: [],
    dimensions: [],
  },

  // Step 4: Review & Finalize (Nested structure)
  reviewDetails: {
    acceptTerms: false,
    additionalNotes: '',
  },

  // Legacy fields for backward compatibility - DEPRECATED
  shipperId: null,
  shipperCompanyName: '',
  shipperFullAddress: '',
  shipperAddress1: '',
  shipperStreetNumber: null,
  shipperCity: '',
  shipperState: '',
  shipperStateCode: '',
  shipperCountry: '',
  shipperCountryCode: '',
  shipperPostal: '',
  shipperLatitude: '',
  shipperLongitude: '',
  shipperName: null,
  shipperPhoneNumber: null,
  shipperEmail: null,

  // Pickup Time
  pickupDate: new Date().toISOString(),
  pickupTime: '',
  pickupStartTime: '',
  pickupEndTime: '',
  pickupIsWindow: false,

  // Step 2: Consignee Details (Flat structure)
  consigneeId: null,
  consigneeCompanyName: '',
  consigneeFullAddress: '',
  consigneeAddress1: '',
  consigneeStreetNumber: null,
  consigneeCity: '',
  consigneeState: '',
  consigneeStateCode: '',
  consigneeCountry: '',
  consigneeCountryCode: '',
  consigneePostal: '',
  consigneeLatitude: '',
  consigneeLongitude: '',
  consigneeName: null,
  consigneePhoneNumber: null,
  consigneeEmail: null,

  // Delivery Time
  deliveryDate: '',
  deliveryTime: '',
  deliveryStartTime: '',
  deliveryEndTime: '',
  deliveryIsWindow: false,

  // Step 3: Order Details
  classification: 'ltl',
  urgency: 'live',
  primaryEquipmentType: '',
  primaryEquipmentTypeFullName: '',
  secondaryEquipmentTypes: '',
  secondaryEquipmentTypeFullNames: '',
  linearFootage: '',
  totalWeight: '',
  insuranceCommercialValue: '',
  insuranceCurrencyType: 'CAD',
  insuranceCommodity: '',

  // Services
  selectedServices: [],

  // Dimensions
  dimensions: [
    {
      id: null,
      handlingUnit: '1',
      handlingUnitNo: 0,
      weight: 0,
      itemLength: 0,
      width: 0,
      height: 0,
      totalWeight: 0,
      freightClass: 0,
      isCommodity: false,
      isStack: true,
      weightMeasurement: 'lbs',
      commodityId: null,
      commodityName: null,
      sub: null,
      description: null,
    },
  ],
  weightMeasurement: 'lbs',
  lengthMeasurement: 'in',

  // Step 4: Review & Finalize
  acceptTerms: false,
  additionalNotes: '',
};

export const initValidationState: ValidationState = {
  // Step 1 Validation (Flat structure)
  shipperId: true,
  shipperCompanyName: true,
  shipperFullAddress: true,
  shipperCity: true,
  shipperState: true,
  shipperPostal: true,
  shipperName: true,
  shipperPhoneNumber: true,
  shipperPhoneNumberError: true,
  shipperEmail: true,
  pickupDate: true,
  pickupTime: true,
  pickupStartTime: true,
  pickupEndTime: true,

  // Step 2 Validation (Flat structure)
  consigneeId: true,
  deliveryDate: true,
  deliveryTime: true,
  deliveryStartTime: true,
  deliveryEndTime: true,
  deliveryIsWindow: true,

  consigneeCompanyName: true,
  consigneeFullAddress: true,
  consigneeCity: true,
  consigneeState: true,
  consigneePostal: true,
  consigneeName: true,
  consigneePhoneNumber: true,
  consigneePhoneNumberError: true,
  consigneeEmail: true,

  // Step 3 Validation
  classification: true,
  urgency: true,
  totalWeight: true,
  linearFootage: true,
  primaryEquipmentType: true,
  insuranceCommercialValue: true,

  // Dimensions Validation
  dimensions: [true],

  // Step 4 Validation
  acceptTerms: true,
};
