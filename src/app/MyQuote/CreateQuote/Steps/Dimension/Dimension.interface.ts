export interface IDimensions {
  id: number;
  handlingUnit: number;
  handlingUnitNo: number;
  weight: number;
  length: number;
  width: number;
  height: number;
  totalWeight: number;
  isStack: boolean;
  description: string | null;
  freightClass: number;
  itemClassForDayross: number;
  isFDARegulated: boolean;
  unitPrice: number;
  unitWeight: number;
}

export interface IAdditionalServices {
  serviceId?: number[];
  dangerousGoods?: boolean;
  dangerGoodsType?: string;
  description?: string;
  emergencyContactExt?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  goodsClass?: string;
  inbond?: boolean;
  inbondType?: string;
  inbondName?: string;
  inbondAddress?: string;
  inbondContactMethod?: string;
  inbondContactValue?: string;
  unitedNationsNumber?: string;
  emergencyEapnbr?: string;
  limitedAccess?: boolean;
  limitedAccessType?: string;
  limitedAccessOther?: string;
  packagingGroup?: string;
  insuranceCommercialValue?: string;
  insuranceCurrencyType?: string;
  insuranceCommodity?: string;
}
export const INITIAL_DIMENSIONS_ACTION = {
  tailgate: false,
  service: false,
  inBond: false,
  loadInsurance: false,
  dangerousGoods: false,
  limitedAccess: false,
  weightMismatch: false,
  linearFootageMismatch: false,
  weightLinearFootageMismatch: false,
  data: null,
};
