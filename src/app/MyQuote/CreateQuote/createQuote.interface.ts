export interface IStep {
  id: number;
  key: string;
  title: string;
  description: string;
  formTitile: string;
  formDescription: string;
  icon: any;
  component: any;
  headerBtn?: {
    text: string;
    icon?: any;
  };
}

export interface IQuoteDetails {
  classification: string;
  urgency: string;
  pickupDate: string | null;
  pickupSensitivityType: string;
  pickupSensitivityValue: string | null;
  deliveryDate: string | null;
  deliverySensitivityType: string;
  deliverySensitivityValue: string | null;
}

export interface ICreateQuoteData {
  customerDetails: any;
  hubSpotCustomerDetails: any;
  divisionId: number | null;
  customerBillingAccountId: number | null;
  quoteDetails: IQuoteDetails;
  shipperConsigneeDetails: any;
  dimensionsDetails: any;
  shipmentDetails: any;
}

export interface ICreateQuoteSliceInitialState {
  isCreateQuoteModal: boolean;
  isDivisionShow: boolean;
  loading: boolean;
  error: any;
  data: {
    currentStep: QuoteKeysType;
    completedSteps: string[];
    createQuoteData: ICreateQuoteData | null;
  };
}

export type QuoteKeysType =
  | 'quote_details'
  | 'shipper_consignee_details'
  | 'dimensions'
  | 'shipment_details';

export type IStepNew = {
  step: number;
  title: string;
  icon: React.ElementType;
  screenTitle: string;
  screenDescription: string;
  key: string;
};
