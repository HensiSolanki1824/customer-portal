import {
  Truck01,
  SwitchHorizontal01,
  Container,
  PackagePlus,
  MarkerPin04,
  LayersThree02,
} from '@untitled-ui/icons-react/build/cjs';
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { CURRENCY, MEASUREMENT } from 'src/constants/common';

import { IStep } from '../constants/createQuote.interface';

// Form data interfaces
export interface CustomerData {
  name: string;
  email: string;
  phone: string;
  company?: string;
}

export interface QuoteDetailsData {
  quoteType: string;
  priority: string;
  notes?: string;
}

export interface ShipperConsigneeData {
  shipper: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    contactName: string;
    contactPhone: string;
  };
  consignee: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    contactName: string;
    contactPhone: string;
  };
}

export interface DimensionsData {
  id: number | null;
  width: number;
  height: number;
  weight: number;
  handlingUnit: string;
  handlingUnitNo: number;
  totalWeight: number;
  freightClass: number;
  isCommodity: boolean;
  isStack: boolean;
  weightMeasurement: string;
  commodityId: number | null;
  commodityName: string | null;
  sub: string | null;
  description: string | null;
  itemLength: number;
}

export interface ShipmentDetailsData {
  serviceType: string;
  specialInstructions?: string;
  insuranceRequired: boolean;
  insuranceValue?: number;
  deliveryDate?: string;
}

export interface StepperFormData {
  customerId: any;
  divisionId: any;
  shipperId: any;
  shipperCompanyName: string;
  shipperAddress: IMapAddress;
  pickupDate: any;
  consigneeId: any;
  consigneeCompanyName: string;
  consigneeAddress: IMapAddress;
  classification: string;
  urgency: string;
  linearFootage: string;
  totalWeight: string;
  insuranceCurrencyType: string;
  primaryEquipmentType: string;
  primaryEquipmentTypeFullName: string;
  secondaryEquipmentTypes: string;
  secondaryEquipmentTypeFullNames: string[];
  deliveryServices: string[];
  deliveryServiceFullNames: string[];
  insuranceCommercialValue: string;
  dimensions: DimensionsData[];
  services: any;
}

// Context state interface
export interface StepperFormState {
  currentStep: number;
  completedSteps: number[];
  errorSteps: number[];
  formData: StepperFormData;
  steps: IStep[];
  isLoading: boolean;
  errors: Record<string, string>;
  customerDetails: {
    customerList: any[];
    recentCustomersList: any[];
    searchCustomer: string;
    selectedCustomer: any;
    selectedDivision: any;
  };
  quoteDetails: {
    serviceType: string;
    urgency: string;
    pickupRigidity: string;
    pickupRigidityValue: string;
    pickupDate: any;
    deliveryDate: any;
    deliveryConstraint: string;
  };
}

// Action types
export type StepperFormAction =
  | { type: 'SET_CURRENT_STEP'; payload: number }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'GO_TO_STEP'; payload: number }
  | { type: 'COMPLETE_STEP'; payload: number }
  | { type: 'SET_FORM_DATA'; payload: Partial<StepperFormData> }
  | { type: 'SET_GLOBAL_DATA'; payload: Partial<StepperFormState> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERRORS'; payload: Record<string, string> }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'RESET_FORM' };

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
  customerId: any;
  shipperId: number | null;
  shipperCompanyName: string;
  shipperAddress: IMapAddress;
  pickupDate: any;
  consigneeId: number | null;
  consigneeCompanyName: string;
  consigneeAddress: IMapAddress;
}

export const initShipperAddress: IMapAddress = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  companyName: '',
  streetNumber: '',
};

export const initConsigneeAddress: IMapAddress = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  companyName: '',
  streetNumber: '',
};

// Reducer function
const stepperFormReducer = (
  state: StepperFormState,
  action: StepperFormAction
): StepperFormState => {
  switch (action.type) {
    case 'SET_CURRENT_STEP':
      return {
        ...state,
        currentStep: action.payload,
      };
    case 'NEXT_STEP':
      return {
        ...state,
        currentStep: Math.min(state.currentStep + 1, state.steps.length),
      };
    case 'PREV_STEP':
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 1),
      };
    case 'GO_TO_STEP':
      return {
        ...state,
        currentStep: Math.max(1, Math.min(action.payload, state.steps.length)),
      };
    case 'COMPLETE_STEP':
      return {
        ...state,
        completedSteps: state.completedSteps.includes(action.payload)
          ? state.completedSteps
          : [...state.completedSteps, action.payload],
      };
    case 'SET_FORM_DATA':
      return {
        ...state,
        formData: {
          ...state.formData,
          ...action.payload,
        },
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.payload,
      };
    case 'CLEAR_ERRORS':
      return {
        ...state,
        errors: {},
      };
    case 'SET_GLOBAL_DATA':
      return {
        ...state,
        ...action.payload,
      };
    // case 'RESET_FORM':
    //   return initialState;
    default:
      return state;
  }
};

// Context interface
interface StepperFormContextType {
  state: StepperFormState;
  actions: {
    setCurrentStep: (step: number) => void;
    nextStep: () => void;
    prevStep: () => void;
    goToStep: (step: number) => void;
    completeStep: (step: number) => void;
    setFormData: (data: Partial<StepperFormData>) => void;
    setGlobalData: (data: Partial<StepperFormState>) => void;
    setLoading: (loading: boolean) => void;
    setErrors: (errors: Record<string, string>) => void;
    clearErrors: () => void;
    resetForm: () => void;
    validateStep: () => any;
    canGoNext: () => boolean;
    canGoBack: () => boolean;
  };
}

// Create context
const StepperFormContext = createContext<StepperFormContextType | undefined>(
  undefined
);

// Provider component
interface StepperFormProviderProps {
  children: ReactNode;
}

export const StepperFormProvider: React.FC<StepperFormProviderProps> = ({
  children,
}) => {
  // Initial state
  const initialState: StepperFormState = {
    currentStep: 1,
    completedSteps: [],
    errorSteps: [],
    formData: {
      customerId: null,
      divisionId: null,
      shipperId: null,
      shipperCompanyName: '',
      shipperAddress: initShipperAddress,
      pickupDate: new Date().toISOString(),
      consigneeId: null,
      consigneeCompanyName: '',
      consigneeAddress: initConsigneeAddress,
      classification: 'ltl',
      urgency: 'live',
      linearFootage: '',
      totalWeight: '',
      insuranceCurrencyType: CURRENCY.CAD,
      primaryEquipmentType: 'V',
      primaryEquipmentTypeFullName: 'Dry Van',
      secondaryEquipmentTypes: '',
      secondaryEquipmentTypeFullNames: [],
      deliveryServices: [],
      deliveryServiceFullNames: [],
      insuranceCommercialValue: '',
      dimensions: [
        {
          id: null,
          handlingUnit: '',
          handlingUnitNo: 0,
          weight: 0,
          itemLength: 0,
          width: 0,
          height: 0,
          totalWeight: 0,
          freightClass: 0,
          isCommodity: false,
          isStack: true,
          weightMeasurement: MEASUREMENT.WEIGHT1.value,
          commodityId: null,
          commodityName: null,
          sub: null,
          description: null,
        },
      ],
      services: {},
    },
    steps: [
      {
        id: 1,
        key: 'add-quote-details',
        title: 'Add Quote Details',
        description: 'Set up quote basics',
        formTitile: 'Add Quote Details',
        formDescription: 'Set up the basic details for your quote',
        icon: PackagePlus,
        component: null, // Will be set later
      },
      {
        id: 2,
        key: 'shipper-consignee-details',
        title: 'Shipper & Consignee',
        description: 'Pickup and Delivery Information',
        formTitile: 'Add Shipper and Consignee Details',
        formDescription:
          'Enter the address information for both shipper and consignee',
        icon: MarkerPin04,
        component: null, // Will be set later
        headerBtn: {
          text: 'Swap Addresses',
          icon: SwitchHorizontal01,
        },
      },
      {
        id: 3,
        key: 'add-dimensions',
        title: 'Add Dimensions',
        description: 'Provide shipment dimensions',
        formTitile: 'Dimensions & Visualizations',
        formDescription:
          'Provide package dimensions to calculate volume and weight',
        icon: LayersThree02,
        component: null, // Will be set later
        headerBtn: {
          text: 'Visualize Trailer',
          icon: Container,
        },
      },
      {
        id: 4,
        key: 'set-shipment-details',
        title: 'Set Shipment Details',
        description: 'Package details and extras',
        formTitile: 'Set Shipment Details',
        formDescription: 'Add essential shipment information for processing',
        icon: Truck01,
        component: null, // Will be set later
      },
    ],
    isLoading: false,
    errors: {},
    customerDetails: {
      customerList: [],
      recentCustomersList: [],
      searchCustomer: '',
      selectedCustomer: null,
      selectedDivision: null,
    },
    quoteDetails: {
      serviceType: '',
      urgency: '',
      pickupRigidity: '',
      pickupRigidityValue: '',
      pickupDate: '',
      deliveryDate: '',
      deliveryConstraint: '',
    },
  };

  const [state, dispatch] = useReducer(stepperFormReducer, initialState);

  const actions = {
    setCurrentStep: (step: number) => {
      dispatch({ type: 'SET_CURRENT_STEP', payload: step });
    },
    nextStep: () => {
      dispatch({ type: 'NEXT_STEP' });
    },
    prevStep: () => {
      dispatch({ type: 'PREV_STEP' });
    },
    goToStep: (step: number) => {
      dispatch({ type: 'GO_TO_STEP', payload: step });
    },
    completeStep: (step: number) => {
      dispatch({ type: 'COMPLETE_STEP', payload: step });
    },
    setFormData: (data: Partial<StepperFormData>) => {
      dispatch({ type: 'SET_FORM_DATA', payload: data });
    },
    setGlobalData: (data: Partial<StepperFormState>) => {
      dispatch({ type: 'SET_GLOBAL_DATA', payload: data });
    },
    setLoading: (loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    },
    setErrors: (errors: Record<string, string>) => {
      dispatch({ type: 'SET_ERRORS', payload: errors });
    },
    clearErrors: () => {
      dispatch({ type: 'CLEAR_ERRORS' });
    },
    resetForm: () => {
      dispatch({ type: 'RESET_FORM' });
    },
    validateStep: () => true,
    canGoNext: (): boolean => state.currentStep < state.steps.length,
    canGoBack: (): boolean => state.currentStep > 1,
  };

  const value: StepperFormContextType = {
    state,
    actions,
  };

  return (
    <StepperFormContext.Provider value={value}>
      {children}
    </StepperFormContext.Provider>
  );
};

// Custom hook to use the context
export const useStepperForm = (): StepperFormContextType => {
  const context = useContext(StepperFormContext);

  if (context === undefined) {
    throw new Error('useStepperForm must be used within a StepperFormProvider');
  }

  return context;
};

export default StepperFormContext;
