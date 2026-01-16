export interface IAddressForm {
  classification: string;
  urgency: string;
  pickupDate: string;
  shipperFullAddress: string | null;
  shipperAddress1: string | null;
  shipperStreetNumber: null;
  shipperCity: string | null;
  shipperState: string | null;
  shipperCountry: string | null;
  shipperPostal: any;
  shipperLatitude: any;
  shipperLongitude: any;
  shipperStateCode: any;
  shipperCountryCode: string | null;
  shipperCompanyName: string | null;
  consigneeFullAddress: string | null;
  consigneeAddress1: string | null;
  consigneeStreetNumber: null;
  consigneeCity: string | null;
  consigneeState: string | null;
  consigneeCountry: string | null;
  consigneePostal: any;
  consigneeLatitude: any;
  consigneeLongitude: any;
  consigneeStateCode: any;
  consigneeCountryCode: any;
  consigneeCompanyName: string | null;
  serviceId: number[] | [];
  limitedAccessType: string | null;
  limitedAccess: boolean;
  limitedAccessOther: string | null;
  totalWeight: string;
  linearFootage: string;
  primaryEquipmentTypeFullName: string;
  primaryEquipmentType: string;
  secondaryEquipmentTypeFullNames: string[];
  secondaryEquipmentTypes: string[];
  inbond: boolean;
  inbondType: string;
  inbondName: string;
  inbondAddress: string;
  inbondContactMethod: string;
  inbondContactValue: string;
  insuranceCommercialValue: string;
  insuranceCurrencyType: string;
  insuranceCommodity: string;
  dangerousGoods: boolean;
  dangerGoodsType: string;
  unitedNationsNumber: string;
  packagingGroup: string;
  goodsClass: string;
  description: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  emergencyContactExt: string;
  emergencyEapnbr: string;
  dimensions: IDimensions[];
  weightMeasurement: string;
  lengthMeasurement: string;
  shipperId: number | null;
  consigneeId: number | null;
}

export interface IDimensions {
  id: number;
  handlingUnit: number;
  handlingUnitNo: number;
  weight: number;
  itemLength: number;
  width: number;
  height: number;
  totalWeight: number;
  isStack: boolean;
  description: string | null;
  freightClass: number;
  itemClassForDayross: number;
}

export interface ILimitedAccessDeliveryDataForm {
  limitedAccessOther: string;
  limitedAccessType: string;
}
export interface ILimitedAccessDelivery {
  handleClose: () => void;
  handleLimitedAccess: (data: ILimitedAccessDeliveryData) => void;
  defaultFormValues?: ILimitedAccessDeliveryDataForm | null;
}

export interface ILimitedAccessDeliveryData {
  limitedAccessOther: string;
  selectedLimitedAccessType: string;
}

export interface IAction {
  mode: string;
  shipper: boolean;
  consignee: boolean;
  tailgate: boolean;
  unusual: boolean;
  service: boolean;
  delivery: boolean;
  limitedAccess: boolean;
}

export interface IInBondForm {
  inbondType: string;
  inbondName: string;
  inbondAddress: string;
  inbondContactValue: string;
  inbondContactMethod: string;
  countryCode: string;
}

export interface IInBondModal {
  handleClose: () => void;
  defaultFormValues?: IInBondForm | null;
  handleInBond: (data: IInBondForm) => void;
}

export interface ILoadInsuranceForm {
  insuranceCommercialValue: string;
  insuranceCurrencyType: string;
  insuranceCommodity: string;
}

export interface ILoadInsurance {
  defaultFormValues?: ILoadInsuranceForm | null;
  handleClose: () => void;
  handleLoadInsurance: (data: ILoadInsuranceForm) => void;
}

export interface IDangerousGoods {
  handleClose: () => void;
  handleDangerousGoods: (data: IDangerousGoodsForm) => void;
  defaultFormValues?: IDangerousGoodsForm | null;
}

export interface IDangerousGoodsForm {
  dangerGoodsType: string;
  unitedNationsNumber: string;
  packagingGroup: string;
  goodsClass: string;
  description: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  emergencyContactExt: string;
  emergencyEapnbr: string;
  emergencyContactCountryCode: string;
}

export interface IQuoteAction {
  weightMismatch: boolean;
  linearFootageMismatch: boolean;
  weightLinearFootageMismatch: boolean;
  tailgate: boolean;
  data?: { [key: string]: any } | null;
}

export interface IMismatchModal {
  handleActionClose: (isTabChange: boolean) => () => void;
  handleMismatch: (fields: (keyof IAddressForm)[]) => void;
  data: { [key: string]: any } | null | undefined;
}

export interface ICustomerStrategyModel {
  handleClose: (isOpen?: boolean) => () => void;
}

export interface IWidgetsModel {
  handleClose: any;
  widgets: IWidgetData[] | [];
}

export interface IWidgetData {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

export interface IRefreshRatesModal {
  handleClose: () => void;
  handleSubmit: (date: any) => () => void;
  isExpiredRefresh: boolean;
}

export interface IQuoteDetailModal {
  handleUpdate?: (data: any) => void;
  setActiveQuotes?: (quotes: any[]) => void;
  setChangedByCustomer?: (changedByCustomer: boolean) => void;
}
