/* eslint-disable max-lines-per-function */
import { CurrencyDollar, InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import parsePhoneNumberFromString, { CountryCode } from 'libphonenumber-js';
import { isEqual, uniq } from 'lodash';
import moment from 'moment';
import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AdditionalServiceInfoModal from 'src/app/AddressBook/Modals/AdditionalServiceInfoModal';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import CommonModal from 'src/components/CommonModal';
import ConfirmModal from 'src/components/ConfirmModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import StepBar from 'src/components/StepBar/StepBar';
import TooltipCmp from 'src/components/TooltipCmp';
import {
  LBS,
  KGS,
  HANDLING_UNIT_NUMBER,
  MEASUREMENT,
  CURRENCY,
  QUOTE_CLASSIFICATION,
  TIME_FORMAT,
  FOOT,
  MAX_LENGTH,
  REGULAR_EXPRESSION_NEW,
} from 'src/constants/common';
import { PATH } from 'src/constants/path';
import {
  createQuote,
  createUpdateService,
  createUpdateDimension,
} from 'src/services/QuoteService';
import {
  formatLinearFootage,
  calculateLinearFootage,
  containsMatchForPrimaryEquipmentType,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import { STEPS } from '../AddressDetails/Address.const';
import { DATE_FORMAT } from '../quote.const';

import {
  requiredFields,
  packagingGroupOptions,
  dangerTypeList,
  inbondTypeList,
  inbondContactMethodList,
} from './dimensions.const';
import Items from './Items';

interface IFormData {
  totalWeight: string | number | undefined;
  linearFootage: string | number | undefined;
  classification: string | null;
  insuranceCommercialValue: string | number | undefined;
  primaryEquipmentType: any;
  insuranceCurrencyType: string;
  insuranceCommodity: string | undefined | null;
  primaryEquipmentTypeFullName: string;
  secondaryEquipmentTypeFullNames: any[];
  secondaryEquipmentTypes: any;
  urgency: string;
  dimensions: [
    {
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
  ];
}

const initFormData: IFormData = {
  linearFootage: '',
  totalWeight: '',
  classification: '',
  insuranceCurrencyType: CURRENCY.CAD,
  insuranceCommodity: undefined,
  insuranceCommercialValue: '',
  primaryEquipmentType: 'V',
  primaryEquipmentTypeFullName: 'Dry Van',
  secondaryEquipmentTypes: '',
  secondaryEquipmentTypeFullNames: [],
  urgency: 'live',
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
      weightMeasurement: MEASUREMENT.WEIGHT1.value,
      commodityId: null,
      commodityName: null,
      sub: null,
      description: null,
    },
  ],
};

const getInitFormData = (isCrossBorder: boolean): IFormData => ({
  ...initFormData,
  insuranceCurrencyType: isCrossBorder ? CURRENCY.USD : CURRENCY.CAD,
});

const initValidForm = {
  totalWeight: true,
  linearFootage: true,
  totalWeightMax: true,
  totalWeightMin: true,
  insuranceCommercialValue: true,
  linearFootageMax: true,
  linearFootageMin: true,
  primaryEquipmentType: true,
  dimensions: [
    {
      handlingUnit: {
        required: true,
        valid: true,
      },
      handlingUnitNo: {
        required: true,
        valid: true,
      },
      weight: {
        required: true,
        valid: true,
      },
      itemLength: {
        required: true,
        valid: true,
      },
      freightClass: {
        required: true,
        valid: true,
      },
      width: {
        required: true,
        valid: true,
      },
      height: {
        required: true,
        valid: true,
      },
      totalWeight: {
        required: true,
        valid: true,
      },
      isCommodity: {
        required: true,
        valid: true,
      },
      isStack: {
        required: true,
        valid: true,
      },
      commodityId: {
        required: true,
        valid: true,
      },
      commodityName: {
        required: true,
        valid: true,
      },
      sub: {
        required: true,
        valid: true,
      },
    },
  ],
};

const initServiceValidForm = {
  limitedAccessOther: true,
  inbondName: true,
  inbondAddress: true,
  inbondContactValue: true,
  unitedNationsNumber: true,
  isEmailValid: true,
  isPhoneValid: true,
  goodsClass: true,
  description: true,
  emergencyContactName: true,
  emergencyContactNumber: true,
  isEmergencyPhoneValid: true,
  emergencyEapnbr: true,
  declaredValue: true,
  isLoadInsuranceValid: true,
  isLoadInsuranceCommodityValid: true,
};

const initAction = {
  tailgate: false,
  unusual: false,
  totalWeightMismatch: false,
  linearFootageMismatch: false,
};

interface IProps {
  setQuoteFormData: (data: any) => void;
  quoteFormData: any;
  setCurrentStep: (step: number) => void;
  currentStep: number;
  serviceList: any;
  serviceTypes: any;
  weightMeasurement: string;
  setWeightMeasurement: (value: string) => void;
  lengthMeasurement: string;
  setLengthMeasurement: (value: string) => void;
  validateMeasurement: any;
  setValidateMeasurement: (value: any) => void;
  initValidateMeasurement: any;
  isCrossBorderOrUSA: boolean;
  setHasReturnedToPreviousStep: (value: boolean) => void;
}

const Dimensions = ({
  setQuoteFormData,
  quoteFormData,
  setCurrentStep,
  currentStep,
  serviceList,
  serviceTypes,
  weightMeasurement,
  setWeightMeasurement,
  lengthMeasurement,
  setLengthMeasurement,
  validateMeasurement,
  setValidateMeasurement,
  initValidateMeasurement,
  isCrossBorderOrUSA,
  setHasReturnedToPreviousStep,
}: IProps) => {
  const navigate = useNavigate();
  const {
    currency,
    isVehicleTypeLoading,
    vehicleTypeOptions,
    handlingUnitOptions,
    isHandlingUnitLoading,
  } = useSelector((state: any) => state.basic);
  const [formData, setFormData] = useState<IFormData>(
    quoteFormData ?? getInitFormData(isCrossBorderOrUSA)
  );
  const [validForm, setValidForm] = useState(initValidForm);
  const [validServicesForm, setValidServicesForm] =
    useState(initServiceValidForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isDimensionLoading, setIsDimensionLoading] = useState(true);
  const [selectedServices, setSelectedServices] = useState<number[]>(
    quoteFormData?.services?.services ?? []
  );
  const [isInbondMoreModalOpen, setIsInbondMoreModalOpen] =
    useState<boolean>(false);
  const [isInbondMore, setIsInbondMore] = useState<boolean>(false);
  const [inbondType, setInbondType] = useState<string>(inbondTypeList[0].value);
  const [inbondName, setInbondName] = useState<string>('');
  const [inbondAddress, setInbondAddress] = useState<string>('');
  const [inbondContactMethod, setInbondContactMethod] = useState<string>(
    inbondContactMethodList[0].value
  );
  const [inbondContactValue, setInbondContactValue] = useState<string>('');
  const [isInbondSaveDisable, setIsInbondSaveDisable] = useState<boolean>(true);
  const [isDeclaredValueMore, setIsDeclaredValueMore] =
    useState<boolean>(false);
  const [declaredValue, setDeclaredValue] = useState<any>(0);
  const [isDangerousMoreModalOpen, setIsDangerousMoreModalOpen] =
    useState<boolean>(false);
  const [isLoadInsuranceModalOpen, setIsLoadInsuranceModalOpen] =
    useState<boolean>(false);
  const [isLoadInsuranceSaveDisable, setIsLoadInsuranceSaveDisable] =
    useState<boolean>(true);
  const [isDangerousMore, setIsDangerousMore] = useState<boolean>(false);
  const [isLoadInsurance, setIsLoadInsurance] = useState<boolean>(false);
  const [loadInsuranceValue, setLoadInsuranceValue] = useState<any>('');
  const [loadInsuranceCommodity, setLoadInsuranceCommodity] = useState<any>('');
  const [loadInsuranceValueUnit, setLoadInsuranceValueUnit] = useState(
    quoteFormData?.insuranceCurrencyType ?? currency
  );
  const [dangerType, setDangerType] = useState<string>(dangerTypeList[0].value);
  const [packagingGroup, setPackagingGroup] = useState<string>(
    packagingGroupOptions[0].value
  );
  const [unitedNationsNumber, setUnitedNationsNumber] = useState<string>('');
  const [goodsClass, setGoodsClass] = useState<string>('');
  const [emergencyContactName, setEmergencyContactName] = useState<string>('');
  const [emergencyContactNumber, setEmergencyContactNumber] =
    useState<string>('');
  const [emergencyEapnbr, setEmergencyEapnbr] =
    useState<string>('1-888-CAN-UTEC');
  const [emergencyPhoneNumber, setEmergencyPhoneNumber] = useState<string>('');
  const [isDangerousFormSubmitted, setIsDangerousFormSubmitted] =
    useState<boolean>(false);
  const [emergencyContactExt, setEmergencyContactExt] = useState<string>('');
  const [isInbondFormSubmitted, setIsInbondFormSubmitted] =
    useState<boolean>(false);

  const [description, setDescription] = useState<string>('');
  const [isDangerousSaveDisable, setIsDangerousSaveDisable] =
    useState<boolean>(true);

  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(true);
  const [declaredValueUnit, setDeclaredValueUnit] = useState(currency);
  const [isTotalWeightOver, setIsTotalWeightOver] = useState<boolean>(false);
  const [isItemLengthOver, setIsItemLengthOver] = useState<boolean>(false);
  const [action, setAction] = useState(initAction);
  const [isTotalWeightManuallyChanged, setIsTotalWeightManuallyChanged] =
    useState(false);
  const [isLinearFootageManuallyChanged, setIsLinearFootageManuallyChanged] =
    useState(false);
  const [totalDimensionsWeight, setTotalDimensionsWeight] = useState(null);
  const [totalWeightValue, setTotalWeightValue] = useState(null);
  const [totalDimensionsLinearFootage, setTotalDimensionsLinearFootage] =
    useState<number | null>(null);
  const [isSelectBoxOpen, setIsSelectBoxOpen] = useState(false);
  const [isFormReadyForSubmission, setIsFormReadyForSubmission] =
    useState<boolean>(false);

  const { t } = useTranslation();

  useEffect(() => {
    if (!allowHandleChecked && !isLoading) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked, isLoading]);

  useEffect(() => {
    if (handlingUnitOptions && handlingUnitOptions.length) {
      if (formData?.dimensions && formData.dimensions.length > 0) {
        const newDataArray = [...formData.dimensions];
        newDataArray[0].handlingUnit =
          handlingUnitOptions.length > 0 && newDataArray[0].handlingUnit === ''
            ? handlingUnitOptions[0].value
            : newDataArray[0].handlingUnit ?? '';

        setFormData((old: any) => ({
          ...old,
          dimensions: newDataArray,
        }));
      }
    }
  }, [handlingUnitOptions]);

  useEffect(() => {
    setQuoteFormData((old: any) => ({
      ...old,

      services: {
        ...old.services,
        services: selectedServices,
      },
    }));
  }, [selectedServices]);

  useEffect(() => {
    if (isInbondMore && allowHandleChecked) {
      setIsInbondMoreModalOpen(true);
    }
  }, [isInbondMore]);

  useEffect(() => {
    if (isDangerousMore && allowHandleChecked) {
      setIsDangerousMoreModalOpen(true);
    }
  }, [isDangerousMore]);

  useEffect(() => {
    if (isLoadInsurance && allowHandleChecked) {
      setIsLoadInsuranceModalOpen(true);
    }
  }, [isLoadInsurance]);

  useEffect(() => {
    if (!isHandlingUnitLoading) {
      setIsDimensionLoading(false);
    }
  }, [isHandlingUnitLoading]);

  useEffect(() => {
    let totalWeight: number | string = 0;
    let weightMeasurementValue = '';
    formData.dimensions.forEach((form: any) => {
      totalWeight += form.totalWeight;
      weightMeasurementValue = form.weightMeasurement;
      const maxLengthOver =
        formData?.dimensions?.[0].weightMeasurement ===
        MEASUREMENT.WEIGHT1.value
          ? LBS.ITEM_LENGTH_OVER
          : KGS.ITEM_LENGTH_OVER;

      if (form.itemLength >= maxLengthOver) {
        setIsItemLengthOver(true);
      }
    });
    totalWeight = totalWeight ? Number(totalWeight).toFixed() : '0';
    const isTotalWeightOverBool =
      weightMeasurementValue === MEASUREMENT.WEIGHT1.value
        ? parseFloat(totalWeight) >= LBS.MAX_WEIGHT
        : parseFloat(totalWeight) >= KGS.MAX_WEIGHT;
    setIsTotalWeightOver(isTotalWeightOverBool);
  }, [formData]);

  useEffect(() => {
    const form = formData?.dimensions.map((formDataField: any) => {
      formDataField.weightMeasurement = weightMeasurement;

      return formDataField;
    });

    setFormData((old: any) => ({
      ...old,
      dimensions: form,
    }));

    const validateMeasurementValue = {
      weight:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.WEIGHT
          : LBS.WEIGHT,
      length:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.LENGTH
          : LBS.LENGTH,
      width:
        weightMeasurement === MEASUREMENT.WEIGHT2.value ? KGS.WIDTH : LBS.WIDTH,
      height:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.HEIGHT
          : LBS.HEIGHT,
    };
    setValidateMeasurement((old: any) => ({
      ...old,
      ...validateMeasurementValue,
    }));
  }, [weightMeasurement]);

  // Check if inbond form data has changed
  const isInbondFormDataChanged = () => {
    if (isInbondSaveDisable) {
      setIsInbondSaveDisable(false);
    }
  };

  // Reset inbond form data
  const handleCloseInbondModal = () => {
    let option = document.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"][name="in-bond"]'
    );

    if (option?.length) {
      option[0].click();
    }

    setInbondName('');
    setInbondAddress('');
    setInbondContactValue('');
    setInbondContactMethod(inbondContactMethodList[0].value);
    setInbondType(inbondTypeList[0].value);

    setValidServicesForm(initServiceValidForm);
    setIsInbondMore(false);
    setIsInbondMoreModalOpen(false);
    setIsInbondSaveDisable(true);
    setIsInbondFormSubmitted(false);
  };

  // Check if dangerous goods form data has changed
  const isDangerousFormDataChanged = () => {
    if (isDangerousSaveDisable) {
      setIsDangerousSaveDisable(false);
    }
  };

  // Reset dangerous goods form data
  const handleCloseDangerousModal = () => {
    let option = document.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"][name="dangerous_goods"]'
    );

    if (option?.length) {
      option[0].click();
    }
    setValidServicesForm(initServiceValidForm);
    setIsDangerousFormSubmitted(false);
    setDangerType(dangerTypeList[0].value);
    setUnitedNationsNumber('');
    setGoodsClass('');
    setDescription('');
    setEmergencyContactName('');
    setEmergencyEapnbr('1-888-CAN-UTEC');
    setEmergencyContactNumber('');
    setEmergencyContactExt('');
    setIsDangerousMore(false);
    setIsDangerousMoreModalOpen(false);
    setIsDangerousSaveDisable(true);
  };

  // Check if load insurance form data has changed
  const isLoadInsuranceFormDataChanged = () => {
    if (isLoadInsuranceSaveDisable) {
      setIsLoadInsuranceSaveDisable(false);
    }
  };

  // Reset load insurance form data
  const handleCloseLoadInsuranceModal = () => {
    let option = document.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"][name="load_insurance"]'
    );

    if (option?.length) {
      option[0].click();
    }

    setFormData((old: any) => ({
      ...old,
      insuranceCommercialValue: undefined,
      insuranceCurrencyType: formData?.insuranceCurrencyType ?? CURRENCY.CAD,
      insuranceCommodity: undefined,
    }));
    setLoadInsuranceValue('');
    setLoadInsuranceValueUnit(formData?.insuranceCurrencyType ?? CURRENCY.CAD);
    setLoadInsuranceCommodity('');
    setValidServicesForm(initServiceValidForm);
    setIsLoadInsuranceModalOpen(false);
    setIsLoadInsuranceSaveDisable(true);
  };

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    if (checked) {
      setSelectedServices((old: any) => [...old, value]);

      if (e.target.name === 'in-bond') {
        setIsInbondMore(true);
        setTimeout(() => {
          setIsInbondMoreModalOpen(true);
        }, 0);
      }

      if (e.target.name === 'dangerous_goods') {
        setIsDangerousMore(true);
        setTimeout(() => {
          setIsDangerousMoreModalOpen(true);
        }, 0);
      }

      if (e.target.name === 'load_insurance') {
        setIsLoadInsurance(true);
        setTimeout(() => {
          setIsLoadInsuranceModalOpen(true);
        }, 0);
      }
    } else {
      let arr = selectedServices.filter((item: any) => item !== value);
      setSelectedServices(arr);

      if (e.target.name === 'in-bond') {
        setIsInbondMore(false);
        setInbondType(inbondTypeList[0].value);
      }

      if (e.target.name === 'dangerous_goods') {
        setIsDangerousMore(false);
      }

      if (e.target.name === 'load_insurance') {
        setIsLoadInsurance(false);
      }
    }
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap [&>div]:px-1 -mx-1 px-2.5">
      {data.map((val: any) =>
        quoteFormData?.classification == QUOTE_CLASSIFICATION.FTL ||
        val.slug === 'load_insurance' ||
        (quoteFormData?.classification !== QUOTE_CLASSIFICATION.FTL &&
          val.loadLinkTerm !== null) ? (
          <div
            className="py-4 relative w-1/6 before:content-[''] before:h-px before:w-[90vw] before:bg-utilityGray200 before:-top-px before:-left-[5vw] before:absolute"
            key={`service_${val.id}`}
          >
            <div className="flex cursor-pointer">
              <CheckBox
                id={`service_${val.id}`}
                onChangeFunc={handleChange}
                name={val.slug}
                value={val.id}
                checked={selectedServices.includes(val.id)}
                parentClassName="mt-px"
              />
              <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5">
                <>
                  <label
                    htmlFor={`service_${val.id}`}
                    className={`leading-4 text-textSecondary text-xs font-medium truncate cursor-pointer`}
                  >
                    {val.slug === 'after_hours_pickup'
                      ? t('QuotingHub.Common.After_Hours_Pickup')
                      : val.name}
                  </label>
                </>
              </div>
            </div>
          </div>
        ) : (
          ''
        )
      )}
    </div>
  );

  const getName = (contactMethod: string) => {
    if (contactMethod === 'fax-number') {
      return 'Fax';
    } else if (contactMethod === 'phone-number') {
      return 'Phone';
    } else {
      return 'Email';
    }
  };

  const parsedPhoneNumber = inbondContactValue
    ? parsePhoneNumberFromString(inbondContactValue)
    : null;
  const defaultValues = {
    phone: parsedPhoneNumber?.nationalNumber || '',
    phone_country_code: parsedPhoneNumber?.country || '',
  };

  const emergencyContactNo = emergencyContactNumber
    ? parsePhoneNumberFromString(emergencyContactNumber)
    : null;
  const defaultEmergencyPhoneValues = {
    phone: emergencyContactNo?.nationalNumber || '',
    phone_country_code: emergencyContactNo?.country || '',
  };

  const isInBondFormValid = () => {
    let valid = true;
    const validFormData = {
      inbondName: true,
      inbondAddress: true,
      inbondContactValue: true,
      unitedNationsNumber: true,
      isEmailValid: false,
      isPhoneValid: true,
    };

    if (isInbondMore) {
      if (inbondName === '' || inbondName === null) {
        validFormData.inbondName = false;
        valid = false;
      }

      if (inbondAddress === '' || inbondAddress === null) {
        validFormData.inbondAddress = false;
        valid = false;
      }

      if (inbondContactValue === '' || inbondContactValue === null) {
        validFormData.inbondContactValue = false;
        valid = false;
      } else {
        validFormData.inbondContactValue = true;

        if (getName(inbondContactMethod) === 'Email') {
          if (REGULAR_EXPRESSION_NEW.EMAIL.test(inbondContactValue)) {
            validFormData.isEmailValid = true;
          } else {
            validFormData.isEmailValid = false;
            valid = false;
          }
        } else {
          validFormData.isEmailValid = true;
        }

        if (getName(inbondContactMethod) === 'Phone') {
          if (!validServicesForm.isPhoneValid) {
            validFormData.isPhoneValid = false;
            valid = false;
          }

          if (!validServicesForm.inbondContactValue) {
            validFormData.inbondContactValue = false;
            valid = false;
          }
        }
      }
    }

    setValidServicesForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const handleChangeRadio = (e: any) => {
    let { value, name } = e.target;
    setInbondContactValue('');

    if (name === 'contactMethod') {
      setValidServicesForm((old) => ({
        ...old,
        inbondName: true,
        inbondAddress: true,
        inbondContactValue: true,
        unitedNationsNumber: true,
        isEmailValid: true,
        isPhoneValid: true,
      }));

      setInbondContactMethod(value);
      setIsInbondFormSubmitted(false);
      isInbondFormDataChanged();
    }

    if (name === 'inbondName') {
      setInbondType(value);
      isInbondFormDataChanged();
    }

    if (name === 'dangerType') {
      setDangerType(value);
      isDangerousFormDataChanged();
    }
  };

  const handleServiceFormData = () => {
    let serviceArr = uniq([
      ...selectedServices,
      ...quoteFormData.services.services,
    ]);
    const formDataCurrent: any = {
      serviceId: serviceArr.join(','),
      limitedAccess: quoteFormData?.services?.isLimitedMore,
      inbond: isInbondMore,
      dangerousGoods: isDangerousMore,
    };

    if (quoteFormData.isLimitedMore) {
      formDataCurrent.limitedAccessType = quoteFormData.limitedAccessType;
      formDataCurrent.limitedAccessOther = quoteFormData.limitedAccessOther;
    }

    if (isInbondMore) {
      formDataCurrent.inbondType = inbondType;
      formDataCurrent.inbondName = inbondName;
      formDataCurrent.inbondAddress = inbondAddress;
      formDataCurrent.inbondContactMethod = inbondContactMethod;
      formDataCurrent.inbondContactValue = inbondContactValue;
    }

    if (isDangerousMore) {
      formDataCurrent.dangerGoodsType = dangerType;
      formDataCurrent.goodsClass = goodsClass;
      formDataCurrent.description = description;
      formDataCurrent.unitedNationsNumber = unitedNationsNumber;
      formDataCurrent.packagingGroup = packagingGroup;
      formDataCurrent.emergencyContactName = emergencyContactName;
      formDataCurrent.emergencyContactNumber = emergencyContactNumber;
      formDataCurrent.emergencyContactExt = emergencyContactExt;
      formDataCurrent.emergencyEapnbr = emergencyEapnbr;
    }

    if (isDeclaredValueMore) {
      formDataCurrent.declaredValue = declaredValue;
      formDataCurrent.isDeclaredValue = isDeclaredValueMore;
      formDataCurrent.currency = declaredValueUnit;
    }

    return formDataCurrent;
  };

  const submitService = (qqId: any, createdQuoteData: any) => {
    let formDataCurrent = handleServiceFormData();
    formDataCurrent.quoteId = qqId;
    createUpdateService(formDataCurrent)
      .then(() => {
        navigate(`${PATH.MY_QUOTE}/${qqId}`, {
          state: {
            classification: createdQuoteData?.classification,
            primaryEquipmentTypeFullName:
              createdQuoteData?.primaryEquipmentTypeFullName,
            isSpotQuoteShow:
              quoteFormData?.classification === QUOTE_CLASSIFICATION.FTL
                ? false
                : quoteFormData?.dimensions?.length > 0 &&
                  containsMatchForPrimaryEquipmentType(
                    createdQuoteData?.primaryEquipmentTypeFullName
                  ),
          },
          replace: true,
        });
      })
      .finally(() => setIsLoading(false))
      .catch(() =>
        WalToast.error(
          t('QuotingHub.QuotingDashboard.Dimensions_service_error'),
          ''
        )
      );
  };

  const handleServiceActionType = (actionKey: string) => {
    setAction((old) => ({ ...old, [actionKey]: true }));
  };

  useEffect(() => {
    if (
      quoteFormData?.dimensions &&
      quoteFormData?.classification === QUOTE_CLASSIFICATION.LTL
    ) {
      if (quoteFormData?.dimensions?.length) {
        for (let i = 0; i < quoteFormData?.dimensions?.length; i++) {
          setValidForm((old: any) => ({
            ...old,
            dimensions: [...old.dimensions, ...initValidForm.dimensions],
          }));
        }
      }
    }

    let serviceForm = quoteFormData.services;
    setAllowHandleChecked(false);

    if (serviceForm) {
      if (serviceForm?.inbond) {
        setIsInbondMore(serviceForm?.inbond);
        setInbondType(serviceForm.inbondType ?? false);
        setInbondName(serviceForm.inbondName);
        setInbondAddress(serviceForm.inbondAddress);
        setInbondContactMethod(serviceForm.inbondContactMethod);
        setInbondContactValue(serviceForm.inbondContactValue);
      }

      if (serviceForm?.isDeclaredValue) {
        setIsDeclaredValueMore(serviceForm?.isDeclaredValueMore);
        setDeclaredValueUnit(serviceForm.declaredValueUnit);
        setDeclaredValue(serviceForm.declaredValue);
      }

      if (serviceForm?.dangerousGoods) {
        setIsDangerousMore(serviceForm?.dangerousGoods);
        setDangerType(serviceForm.dangerGoodsType);
        setPackagingGroup(serviceForm.packagingGroup);
        setUnitedNationsNumber(serviceForm.unitedNationsNumber);
        setGoodsClass(serviceForm.goodsClass);
        setEmergencyContactName(serviceForm.emergencyContactName);
        setEmergencyContactNumber(serviceForm.emergencyContactNumber);
        setEmergencyContactExt(serviceForm.emergencyContactExt);
        setEmergencyEapnbr(serviceForm.emergencyEapnbr);
        setDescription(serviceForm.description);
      }

      if (serviceForm?.isLoadInsurance) {
        setLoadInsuranceCommodity(quoteFormData?.insuranceCommodity);
        setLoadInsuranceValueUnit(quoteFormData?.insuranceCurrencyType);
        setLoadInsuranceValue(quoteFormData?.insuranceCommercialValue);
      }
    }
  }, []);

  const dimensionItemHasSomeValue = (dimItem: any) => {
    const hasSomeValueAvailable = Boolean(
      dimItem.weight ||
        dimItem.totalWeight ||
        dimItem.handlingUnitNo ||
        dimItem.itemLength ||
        dimItem.width ||
        dimItem.height ||
        dimItem.freightClass ||
        (dimItem.isCommodity && (dimItem.commodityId || dimItem.sub))
    );

    return hasSomeValueAvailable;
  };

  const isValidDimensions = () => {
    let isValidForm = true;
    let validData: any = [];

    if (formData?.classification === QUOTE_CLASSIFICATION.LTL) {
      formData.dimensions?.forEach((form: any) => {
        const hasSomeValue = dimensionItemHasSomeValue(form);

        let validation = {};

        if (hasSomeValue) {
          validation = {
            ...initValidForm.dimensions?.[0],
            handlingUnit: {
              required: Boolean(form.handlingUnit),
              valid: Boolean(form.handlingUnit),
            },
            weight: {
              required: Boolean(form.weight),
              valid: Boolean(form.weight),
            },
            totalWeight: {
              required: Boolean(form.totalWeight),
              valid: form.totalWeight <= validateMeasurement.maxTotalWeight,
            },
            handlingUnitNo: {
              required: Boolean(form.handlingUnitNo),
              valid: form.handlingUnitNo <= HANDLING_UNIT_NUMBER,
            },
            itemLength: {
              required: Boolean(form.itemLength),
              valid: form.itemLength <= validateMeasurement.length,
            },
            width: {
              required: Boolean(form.width),
              valid: form.width <= validateMeasurement.width,
            },
            height: {
              required: Boolean(form.height),
              valid: form.height <= validateMeasurement.height,
            },
            freightClass: {
              required: Boolean(form.freightClass),
              valid: form.freightClass > 0,
            },
            commodityId: {
              required: form.isCommodity ? Boolean(form.commodityId) : true,
              valid: form.isCommodity ? Boolean(form.commodityId) : true,
            },
            sub: {
              required: form.isCommodity ? Boolean(form.sub) : true,
              valid: form.isCommodity ? Boolean(form.sub) : true,
            },
          };
        } else {
          validation = {
            handlingUnit: {
              required: true,
              valid: true,
            },
            handlingUnitNo: {
              required: true,
              valid: true,
            },
            weight: {
              required: true,
              valid: true,
            },
            itemLength: {
              required: true,
              valid: true,
            },
            freightClass: {
              required: true,
              valid: true,
            },
            width: {
              required: true,
              valid: true,
            },
            height: {
              required: true,
              valid: true,
            },
            totalWeight: {
              required: true,
              valid: true,
            },
            isCommodity: {
              required: true,
              valid: true,
            },
            isStack: {
              required: true,
              valid: true,
            },
            commodityId: {
              required: true,
              valid: true,
            },
            commodityName: {
              required: true,
              valid: true,
            },
            sub: {
              required: true,
              valid: true,
            },
          };
        }
        validData.push(validation);
      });

      isValidForm = validData.every((form: any) =>
        requiredFields.every(
          (requiredField) =>
            form[requiredField].required && form[requiredField].valid
        )
      );
    }

    return { isValidForm, validData };
  };

  const isFormValid = () => {
    let valid = true;
    const validFormData = {
      primaryEquipmentType: true,
      totalWeightMax: true,
      totalWeightMin: true,
      totalWeight: true,
      linearFootage: true,
      linearFootageMax: true,
      linearFootageMin: true,
      dimensions: [],
    };

    if (!formData.primaryEquipmentType) {
      validFormData.primaryEquipmentType = false;
      valid = false;
    }

    if (
      formData.totalWeight !== '' &&
      (formData.totalWeight || formData.totalWeight === 0)
    ) {
      if (Number(formData.totalWeight) > 100000) {
        validFormData.totalWeightMax = false;
        valid = false;
      }

      if (Number(formData.totalWeight) <= 0) {
        validFormData.totalWeightMin = false;
        valid = false;
      }
    }

    if (formData?.classification !== QUOTE_CLASSIFICATION.FTL) {
      if (
        formData.linearFootage !== '' &&
        (formData.linearFootage || formData.linearFootage === 0)
      ) {
        if (Number(formData.linearFootage) > 53) {
          validFormData.linearFootageMax = false;
          valid = false;
        }

        if (Number(formData.linearFootage) <= 0) {
          validFormData.linearFootageMin = false;
          valid = false;
        }
      }

      if (!formData.linearFootage || formData.linearFootage === '') {
        validFormData.linearFootage = false;
        valid = false;
      }
    }

    if (!formData.totalWeight) {
      validFormData.totalWeight = false;
      valid = false;
    }

    const { isValidForm, validData } = isValidDimensions();

    setValidForm((old: any) => ({
      ...old,
      ...validFormData,
      dimensions: validData,
    }));

    return isValidForm && valid;
  };

  useEffect(() => {
    if (
      !isEqual(validateMeasurement, initValidateMeasurement) &&
      !weightMeasurement
    ) {
      isFormValid();
    }
  }, [validateMeasurement]);

  const validation = () => {
    let valid = true;
    const validFormData = {
      limitedAccessOther: true,
      inbondName: true,
      inbondAddress: true,
      inbondContactValue: true,
      isEmailValid: true,
      isPhoneValid: true,
      unitedNationsNumber: true,
      goodsClass: true,
      description: true,
      emergencyContactName: true,
      emergencyContactNumber: true,
      emergencyEapnbr: true,
      isEmergencyPhoneValid: true,
      declaredValue: true,
      isLoadInsuranceValid: true,
      isLoadInsuranceCommodityValid: true,
    };

    if (isInbondMore) {
      if (inbondName === '' || inbondName === null) {
        validFormData.inbondName = false;
        valid = false;
      }

      if (inbondAddress === '' || inbondAddress === null) {
        validFormData.inbondAddress = false;
        valid = false;
      }

      if (inbondContactValue === '' || inbondContactValue === null) {
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,15}/g;
        validFormData.inbondContactValue = false;

        if (
          getName(inbondContactMethod) === 'Email' &&
          !emailRegex.test(inbondContactValue)
        ) {
          validFormData.isEmailValid = false;
          valid = false;
        }
      }
    }

    if (isDangerousMore) {
      if (unitedNationsNumber === '' || unitedNationsNumber === null) {
        validFormData.unitedNationsNumber = false;
        valid = false;
      }

      if (goodsClass === '' || goodsClass === null) {
        validFormData.goodsClass = false;
        valid = false;
      }

      if (description === '' || description === null) {
        validFormData.description = false;
        valid = false;
      }

      if (emergencyContactName === '' || emergencyContactName === null) {
        validFormData.emergencyContactName = false;
        valid = false;
      }

      if (emergencyContactNumber === '' || emergencyContactNumber === null) {
        validFormData.emergencyContactNumber = false;
        valid = false;
      }

      if (emergencyEapnbr === '' || emergencyEapnbr === null) {
        validFormData.emergencyEapnbr = false;
        valid = false;
      }
    }

    if (isDeclaredValueMore) {
      if (!declaredValue) {
        validFormData.declaredValue = false;
        valid = false;
      }
    }

    if (isLoadInsurance) {
      if (!loadInsuranceValue) {
        validFormData.isLoadInsuranceValid = false;
        valid = false;
      }

      if (!loadInsuranceCommodity) {
        validFormData.isLoadInsuranceCommodityValid = false;
        valid = false;
      }
    }
    setValidServicesForm(validFormData);

    return valid;
  };

  const isDangerousGoodsFormValid = () => {
    let valid = true;
    const validFormData = {
      unitedNationsNumber: true,
      goodsClass: true,
      description: true,
      emergencyContactName: true,
      emergencyContactNumber: true,
      isEmergencyPhoneValid: true,
      emergencyEapnbr: true,
    };

    if (isDangerousMore) {
      if (unitedNationsNumber === '' || unitedNationsNumber === null) {
        validFormData.unitedNationsNumber = false;
        valid = false;
      }

      if (goodsClass === '' || goodsClass === null) {
        validFormData.goodsClass = false;
        valid = false;
      }

      if (description === '' || description === null) {
        validFormData.description = false;
        valid = false;
      }

      if (emergencyContactName === '' || emergencyContactName === null) {
        validFormData.emergencyContactName = false;
        valid = false;
      }

      if (emergencyPhoneNumber === '' || emergencyPhoneNumber === null) {
        validFormData.emergencyContactNumber = false;
        valid = false;
      } else {
        if (!validServicesForm.isEmergencyPhoneValid) {
          validFormData.isEmergencyPhoneValid = false;
          valid = false;
        }
      }

      if (emergencyEapnbr === '' || emergencyEapnbr === null) {
        validFormData.emergencyEapnbr = false;
        valid = false;
      }
    }

    setValidServicesForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const isLoadInsuranceFormValid = () => {
    let valid = true;
    const validFormData = {
      isLoadInsuranceValid: true,
      isLoadInsuranceCommodityValid: true,
    };

    if (!loadInsuranceValue) {
      validFormData.isLoadInsuranceValid = false;
      valid = false;
    }

    if (!loadInsuranceCommodity) {
      validFormData.isLoadInsuranceCommodityValid = false;
      valid = false;
    }
    setValidServicesForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const submitDimension = (qId: number, createdQuoteData: any) => {
    const form = formData?.dimensions
      .map((formDataField: any) => {
        formDataField.quoteId = qId;

        const hasSomeValue = dimensionItemHasSomeValue(formDataField);

        if (hasSomeValue) {
          return formDataField;
        } else {
          return false;
        }
      })
      .filter((e: any) => e);

    if (form.length > 0) {
      createUpdateDimension({
        dimensions: form,
        quoteId: qId,
      })
        .then((result) => {
          if (result) {
            submitService(qId, createdQuoteData);
          }
        })
        .catch((err) => {
          setIsLoading(false);
          console.error(err);
          WalToast.error(t('QuotingHub.Common.Dimensions_update_error'), '');
        });
    } else {
      submitService(qId, createdQuoteData);
    }
  };

  const submitAddressData = () => {
    const pickupDateTime = moment(quoteFormData.pickupDate)
      .utc()
      .format(`${DATE_FORMAT} ${TIME_FORMAT}`);

    const payload: any = {
      customerMasterId: quoteFormData.customerMasterId,
      pickupDate: pickupDateTime,
      shipperId: quoteFormData.shipperId,
      shipperCompanyName: quoteFormData.shipperCompanyName,
      shipperFullAddress: quoteFormData.shipperAddress.fullAddress,
      shipperAddress1: quoteFormData.shipperAddress.address1,
      shipperStreetNumber: quoteFormData?.shipperAddress?.streetNumber || null,
      shipperCity: quoteFormData.shipperAddress.city,
      shipperState: quoteFormData.shipperAddress.state,
      shipperCountry: quoteFormData.shipperAddress.country,
      shipperPostal: quoteFormData.shipperAddress.postal,
      shipperLatitude: quoteFormData.shipperAddress.latitude?.toString(),
      shipperLongitude: quoteFormData.shipperAddress.longitude?.toString(),
      shipperStateCode: quoteFormData.shipperAddress.stateCode,
      shipperCountryCode: quoteFormData.shipperAddress.countryCode,
      consigneeId: quoteFormData.consigneeId,
      consigneeCompanyName: quoteFormData.consigneeCompanyName,
      consigneeFullAddress: quoteFormData.consigneeAddress.fullAddress,
      consigneeAddress1: quoteFormData.consigneeAddress.address1,
      consigneeStreetNumber:
        quoteFormData?.consigneeAddress?.streetNumber || null,
      consigneeCity: quoteFormData.consigneeAddress.city,
      consigneeState: quoteFormData.consigneeAddress.state,
      consigneeCountry: quoteFormData.consigneeAddress.country,
      consigneePostal: quoteFormData.consigneeAddress.postal,
      consigneeLatitude: quoteFormData.consigneeAddress.latitude?.toString(),
      consigneeLongitude: quoteFormData.consigneeAddress.longitude?.toString(),
      consigneeStateCode: quoteFormData.consigneeAddress.stateCode,
      consigneeCountryCode: quoteFormData.consigneeAddress.countryCode,
      primaryEquipmentType: formData.primaryEquipmentType?.toString(),
      secondaryEquipmentTypes: formData.secondaryEquipmentTypes?.toString(),
      primaryEquipmentTypeFullName:
        formData.primaryEquipmentTypeFullName?.toString(),
      secondaryEquipmentTypeFullNames:
        formData.secondaryEquipmentTypeFullNames?.toString(),
      linearFootage: formData.linearFootage ?? undefined,
      totalWeight: formData.totalWeight ?? undefined,
      classification: formData?.classification,
      insuranceCommercialValue: formData.insuranceCommercialValue ?? 0,
      insuranceCurrencyType: formData.insuranceCurrencyType ?? 0,
      insuranceCommodity: formData.insuranceCommodity ?? undefined,
      isFromQuoteRequest: false,
      urgency: formData?.urgency,
    };

    if (window.MODE !== 'production' && quoteFormData?.emailContentId) {
      payload.emailContentId = quoteFormData?.emailContentId;
    }

    if (window.MODE !== 'production' && quoteFormData?.urgency) {
      payload.urgency = quoteFormData?.urgency;
    }

    setIsLoading(true);

    createQuote({ ...payload })
      .then((result: any) => {
        console.log('🚀 ~ submitAddressData ~ result:', result);

        if (result) {
          if (formData?.classification === QUOTE_CLASSIFICATION?.LTL) {
            submitDimension(result?.data?.data?.id, result?.data?.data);
          } else {
            submitService(result?.data?.data?.id, result?.data?.data);
          }
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        const errMsg =
          error?.response?.status === 409
            ? error?.response?.data?.message
            : t('QuotingHub.QuotingDashboard.Dimensions_create_quote_error');
        WalToast.error(errMsg, '');
      });
  };

  const handleSubmit = (event: any) => {
    event.preventDefault();
    const isFormValidResponse = isFormValid();
    const validationResponse = validation();

    if (!isFormValidResponse || !validationResponse) {
      return true;
    }

    setQuoteFormData((old: any) => ({
      ...old,
      ...formData,
      services: {
        ...old.services,
        serviceId: selectedServices.join(','),
        services: selectedServices,
      },
    }));

    if (
      formData?.classification === QUOTE_CLASSIFICATION?.LTL &&
      quoteFormData?.services?.isTailgate.length &&
      (isTotalWeightOver || isItemLengthOver)
    ) {
      setIsLoading(false);
      handleServiceActionType('tailgate');
    } else if (
      totalDimensionsWeight && // dev note : totalDimensionsWeight is zero/null means dimension is not entered as its optional
      totalDimensionsWeight != formData.totalWeight &&
      formData?.classification === QUOTE_CLASSIFICATION?.LTL
    ) {
      handleServiceActionType('totalWeightMismatch');
    } else if (
      totalDimensionsLinearFootage &&
      totalDimensionsLinearFootage != Number(formData.linearFootage) &&
      formData?.classification === QUOTE_CLASSIFICATION?.LTL
    ) {
      handleServiceActionType('linearFootageMismatch');
    } else {
      submitAddressData();
    }
  };

  const handleMeasurement =
    (lengthMeasurementValue: string) => (event: any) => {
      const { value } = event.target;
      setWeightMeasurement(value);
      setLengthMeasurement(lengthMeasurementValue);
    };

  const handleModalClose = useCallback(
    (status: boolean) => () => {
      setAction(initAction);

      if (status) {
        submitAddressData();
      }
    },
    [action]
  );

  const handleWeightModalClose = useCallback(
    (status: boolean) => () => {
      setAction(initAction);

      if (status) {
        const totalDimensionsWeightData = quoteFormData.dimensions?.reduce(
          (sum: number, item: any) => sum + (+item.totalWeight || 0),
          0
        );
        setFormData((old: any) => ({
          ...old,
          totalWeight: totalDimensionsWeightData,
        }));
        setTotalDimensionsWeight(totalDimensionsWeightData);
        setTotalWeightValue(totalDimensionsWeightData);
      }
    },
    [action]
  );

  const handleLinearFootageModalClose = useCallback(
    (status: boolean) => () => {
      setAction(initAction);

      if (status) {
        const totalDimensionsLinearFootageData =
          formatLinearFootage(
            calculateLinearFootage(
              quoteFormData?.dimensions,
              quoteFormData?.primaryEquipmentType
            )
          ) || undefined;

        setFormData((old: any) => ({
          ...old,
          linearFootage: totalDimensionsLinearFootageData,
        }));

        setTotalDimensionsLinearFootage(totalDimensionsLinearFootageData);
      }
    },
    [action]
  );

  const handleNumberChange = (
    country: CountryCode,
    phone: string,
    code: string
  ) => {
    if (phone) {
      defaultValues.phone_country_code = country;
      setInbondContactValue(`+${code}${phone}`);
    }
  };

  const handleNumberOnBlur = (
    country: CountryCode,
    phone: string,
    code: string,
    isPhoneValid: boolean
  ) => {
    if (!isInbondFormSubmitted) {
      return;
    }

    var validFormData = {
      phone: true,
      isPhoneValid: true,
      inbondContactValue: true,
    };

    if (phone === '') {
      validFormData.phone = false;
      validFormData.isPhoneValid = false;
      validFormData.inbondContactValue = false;
    } else {
      validFormData.isPhoneValid = isPhoneValid;
    }

    setValidServicesForm((old) => ({ ...old, ...validFormData }));
  };

  const handleDangerPhoneChange = (
    country: CountryCode,
    phone: string,
    code: string,
    isValid: boolean
  ) => {
    var validFormData = {
      emergencyContactNumber: true,
      isEmergencyPhoneValid: true,
    };
    defaultEmergencyPhoneValues.phone_country_code = country;
    setEmergencyContactNumber(`+${code}${phone}`);
    setEmergencyPhoneNumber(`${phone}`);

    if (phone === '') {
      validFormData.emergencyContactNumber = false;
      validFormData.isEmergencyPhoneValid = false;
    } else {
      validFormData.isEmergencyPhoneValid = isValid;
    }

    setValidServicesForm({ ...validServicesForm, ...validFormData });
  };

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  const handleLinearFootageBlur = (value: any) => {
    if (!isNaN(value) && value > 0) {
      const roundedValue = formatLinearFootage(value);

      setFormData((old: any) => ({
        ...old,
        linearFootage: roundedValue,
      }));

      setQuoteFormData((prev: any) => ({
        ...prev,
        addressDetail: {
          ...prev.addressDetail,
          linearFootage: roundedValue,
        },
      }));
    }
  };

  const checkFormReadiness = useCallback(() => {
    const hasRequiredFields = Boolean(
      formData.totalWeight &&
        formData.primaryEquipmentType &&
        (formData.classification === QUOTE_CLASSIFICATION.FTL ||
          formData.linearFootage)
    );

    let isDimensionsValid = true;

    if (formData.classification === QUOTE_CLASSIFICATION.LTL) {
      isDimensionsValid = formData.dimensions.every((dim: any) => {
        const hasSomeValue = dimensionItemHasSomeValue(dim);

        if (!hasSomeValue) {
          return true;
        }

        const hasValidFields = Boolean(
          dim.handlingUnit &&
            dim.handlingUnitNo > 0 &&
            dim.weight > 0 &&
            dim.itemLength > 0 &&
            dim.width > 0 &&
            dim.height > 0 &&
            dim.freightClass > 0 &&
            (!dim.isCommodity || (dim.commodityId && dim.sub))
        );

        return hasValidFields;
      });
    }

    const isReady = hasRequiredFields && isDimensionsValid;
    setIsFormReadyForSubmission(isReady);
  }, [formData, dimensionItemHasSomeValue]);

  useEffect(() => {
    checkFormReadiness();
  }, [checkFormReadiness]);

  useEffect(() => {
    if (formData?.linearFootage && Number(formData.linearFootage) <= 53) {
      setValidForm((old) => ({
        ...old,
        linearFootageMax: true,
      }));
    }
  }, [formData.linearFootage]);

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center flex-wrap gap-x-2">
          <div className="flex-1">
            <h6 className="text-grayLight900 text-lg font-semibold">
              {t('QuotingHub.QuotingDashboard.Add_Quote_Details')}
            </h6>
            <p className="text-grayLight600 text-xs font-medium">
              {t(
                'QuotingHub.QuotingDashboard.Track_and_Review_Every_Detail_of_Your_Quote'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonCmp
              onClick={() => {
                let formDataCurrent = handleServiceFormData();
                setQuoteFormData((old: any) => ({
                  ...old,
                  ...formData,
                  services: {
                    ...old.services,
                    ...formDataCurrent,
                    serviceId: selectedServices.join(','),
                    services: selectedServices,
                  },
                }));
                setCurrentStep(currentStep - 1);
                setHasReturnedToPreviousStep(true);
              }}
              className="btn_secondary_black min-w-[75px]"
              disabled={currentStep === 1}
            >
              {t('Common.Back')}
            </ButtonCmp>

            <ButtonCmp
              type="submit"
              className="btn-outline-primary min-w-[75px]"
              onClick={handleSubmit}
              disabled={
                isLoading ||
                isVehicleTypeLoading ||
                isDimensionLoading ||
                !isFormReadyForSubmission
              }
              loading={isLoading}
            >
              {t('Common.Finish')}
            </ButtonCmp>
          </div>
        </div>
        <StepBar
          steps={STEPS}
          activeStep={currentStep}
          variant="progressOnly"
        ></StepBar>
      </div>

      <div className="space-y-1.5 w-full  ">
        <h6 className="form_label mb-0 block text-sm">
          {t('Common.Load_Details')}
        </h6>
        <div className="rounded-xl border border-utilityGray200 bg-gray25 p-5">
          <div className="flex flex-wrap gap-y-3 -mx-1.5">
            <InputText
              parentClassName="w-[20%] px-1.5 flex-1"
              label={t('Common.Total_Weight')}
              inputName="totalWeight"
              inputType="number"
              placeholder={t('QuotingHub.Common.Enter_total_weight')}
              labelClassName="mb-1.5 block"
              value={totalWeightValue ?? formData.totalWeight}
              shouldFormatNumber={true}
              inputValueUnitType={weightMeasurement.toLowerCase()}
              required
              className={`${
                !validForm?.totalWeight
                  ? 'border border-red-500 border-solid'
                  : ''
              }`}
              onChangeFunc={(e) => {
                const newValue = e?.target?.value;

                if (Number(newValue) >= 0 || newValue === '') {
                  setFormData((old: any) => ({
                    ...old,
                    totalWeight: newValue,
                  }));

                  setTotalWeightValue(newValue);

                  if (newValue > 0) {
                    setIsTotalWeightManuallyChanged(true);
                  } else {
                    setIsTotalWeightManuallyChanged(false);
                  }
                } else {
                  setIsTotalWeightManuallyChanged(false);
                  setTotalWeightValue(newValue || 0);
                }

                setValidForm((old) => ({
                  ...old,
                  totalWeight: true,
                  totalWeightMax: true,
                  totalWeightMin: true,
                }));
              }}
              errorText={
                !validForm.totalWeightMin
                  ? t('QuotingHub.QuotingDashboard.Total_weight_min_error')
                  : !validForm.totalWeightMax
                  ? t('QuotingHub.QuotingDashboard.Total_weight_max_error')
                  : ''
              }
              isAllowDecimal={true}
              maxLength={6}
            />

            {formData?.classification === QUOTE_CLASSIFICATION.LTL ? (
              <InputText
                parentClassName="w-[20%] px-1.5 flex-1"
                label={t(
                  'QuotingHub.QuotingDashboard.Linear_Footage_(Auto-calc)'
                )}
                inputName="linearFootage"
                inputType="number"
                placeholder={t('QuotingHub.Common.Enter_linear_footage')}
                labelClassName="mb-1.5 block"
                value={formData.linearFootage}
                required={formData?.classification !== QUOTE_CLASSIFICATION.FTL}
                shouldFormatNumber={true}
                maxLength={2}
                className={`${
                  !validForm?.linearFootage
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                onChangeFunc={(e) => {
                  let newValue = e?.target?.value;

                  if (/^\d*\.?\d*$/.test(newValue)) {
                    setFormData((old: any) => ({
                      ...old,
                      linearFootage: newValue,
                    }));

                    setValidForm((old) => ({
                      ...old,
                      linearFootage: true,
                      linearFootageMax: true,
                      linearFootageMin: true,
                    }));

                    if (newValue > 0) {
                      setIsLinearFootageManuallyChanged(true);
                    } else {
                      setIsLinearFootageManuallyChanged(false);
                    }
                  }
                }}
                onBlur={(event) => {
                  if (event?.target?.value) {
                    let value = parseFloat(event.target.value);

                    if (value > 53) value = 53;
                    handleLinearFootageBlur(value);
                  }
                }}
                inputValueUnitType="ft"
                errorText={
                  !validForm.linearFootageMin
                    ? t('QuotingHub.QuotingDashboard.Linear_footage_min_error')
                    : !validForm.linearFootageMax
                    ? t('QuotingHub.QuotingDashboard.Linear_footage_max_error')
                    : ''
                }
              />
            ) : (
              false
            )}

            {formData?.classification === QUOTE_CLASSIFICATION.FTL ||
            formData?.classification === QUOTE_CLASSIFICATION.LTL ? (
              <SelectBox
                parentClassName="w-[20%] px-1.5 flex-1"
                required
                name="primaryEquipmentType"
                placeholder={t('QuotingHub.QuotingDashboard.Select_eqpt_type')}
                label={t(
                  'QuotingHub.QuotingDashboard.Select_a_Primary_Equipment_Type'
                )}
                labelClassName="form_label mb-1.5 block"
                options={vehicleTypeOptions}
                value={vehicleTypeOptions.find(
                  (item: any) => formData.primaryEquipmentType === item.value
                )}
                isLoading={isVehicleTypeLoading}
                isMultipleSelection={false}
                onChangeFunc={(event: any) => {
                  setValidForm((old) => ({
                    ...old,
                    primaryEquipmentType: true,
                  }));

                  const secondaryEquipmentTypesWithOutPrimary =
                    formData?.secondaryEquipmentTypes
                      ? formData?.secondaryEquipmentTypes?.filter(
                          (set: any) => set !== event?.value
                        )
                      : [];
                  const secondaryEquipmentTypeFullNamesWithOutPrimary =
                    formData?.secondaryEquipmentTypeFullNames
                      ? formData?.secondaryEquipmentTypeFullNames?.filter(
                          (setf: any) => setf !== event?.label
                        )
                      : [];
                  setFormData((old) => ({
                    ...old,
                    primaryEquipmentType: event?.value,
                    primaryEquipmentTypeFullName: event?.label,
                    secondaryEquipmentTypes:
                      secondaryEquipmentTypesWithOutPrimary,
                    secondaryEquipmentTypeFullNames:
                      secondaryEquipmentTypeFullNamesWithOutPrimary,
                  }));
                }}
                errorText={!validForm.primaryEquipmentType ? true : false}
              />
            ) : (
              false
            )}

            {formData?.classification === QUOTE_CLASSIFICATION.FTL ||
            formData?.classification === QUOTE_CLASSIFICATION.LTL ? (
              <SelectBox
                // SelectDropdownWrapClass="multi-select-v2-dropdown"
                parentClassName="w-[20%] min-w-[295px] px-1.5 flex-1 multi-select-v2"
                // selectValueMainClass="multi-select-v2-value"
                selectoptiontext="!mr-0"
                isClearable={false}
                name="secondaryEquipmentTypes"
                placeholder={t('QuotingHub.QuotingDashboard.Select_eqpt_type')}
                label={t(
                  'QuotingHub.QuotingDashboard.Select_a_Secondary_Equipment_Types'
                )}
                labelClassName="form_label mb-1.5 block"
                options={vehicleTypeOptions.filter(
                  (eto: any) => eto.value !== formData.primaryEquipmentType
                )}
                value={
                  Array.isArray(formData.secondaryEquipmentTypes)
                    ? formData.secondaryEquipmentTypes
                        ?.map((val: any) => {
                          const findValue = vehicleTypeOptions.find(
                            (v: any) => v.value === val
                          );

                          if (findValue) {
                            return findValue;
                          }

                          return null;
                        })
                        ?.filter(Boolean)
                    : []
                }
                isLoading={isVehicleTypeLoading}
                isMultipleSelection={true}
                onChangeFunc={(event: any) => {
                  const newValue = event.map((e: any) => e.value);
                  const newLabel = event.map((e: any) => e.label);
                  setFormData((old) => ({
                    ...old,
                    secondaryEquipmentTypes: newValue,
                    secondaryEquipmentTypeFullNames: newLabel,
                  }));
                }}
                onMenuOpen={() => setIsSelectBoxOpen(true)}
                onMenuClose={() => setIsSelectBoxOpen(false)}
                menuIsOpen={isSelectBoxOpen}
                // isMultipleEquipmentType={true}
                // maxVisibleValues={3}
              />
            ) : (
              false
            )}

            <div className="w-[20%] min-w-max px-1.5 flex-1">
              <div className="flex gap-x-1">
                <InputText
                  parentClassName="flex-1"
                  inputName="insuranceCommercialValue"
                  inputType="number"
                  label={t('Common.Commercial_Value')}
                  className="pl-8 "
                  labelIconRight={
                    <div className="flex gap-2">
                      <Radio
                        id={`insuranceCurrencyTypeGroup_cad`}
                        onChangeFunc={(e) => {
                          if (e.target.checked) {
                            setFormData((old: any) => ({
                              ...old,
                              insuranceCurrencyType: CURRENCY.CAD,
                            }));
                          }
                        }}
                        inputName={'insurance_currency'}
                        value={CURRENCY.CAD}
                        checked={
                          formData.insuranceCurrencyType === CURRENCY.CAD
                        }
                      />
                      <label
                        htmlFor={`insuranceCurrencyTypeGroup_cad`}
                        className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                      >
                        {CURRENCY.CAD}
                      </label>
                      <Radio
                        id={`insuranceCurrencyTypeGroup_usd`}
                        onChangeFunc={(e) => {
                          if (e.target.checked) {
                            setFormData((old: any) => ({
                              ...old,
                              insuranceCurrencyType: CURRENCY.USD,
                            }));
                          }
                        }}
                        inputName={'insurance_currency'}
                        value={CURRENCY.USD}
                        checked={
                          formData.insuranceCurrencyType === CURRENCY.USD
                        }
                      />
                      <label
                        htmlFor={`insuranceCurrencyTypeGroup_usd`}
                        className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                      >
                        {CURRENCY.USD}
                      </label>
                    </div>
                  }
                  placeholder={t('QuotingHub.Common.Enter_commercial_value')}
                  value={formData.insuranceCommercialValue}
                  icon={<CurrencyDollar className="input-currency-sign" />}
                  isAllowDecimal={true}
                  maxLength={6}
                  onChangeFunc={(e) => {
                    const newValue = e?.target?.value;
                    setFormData((old: any) => ({
                      ...old,
                      insuranceCommercialValue: newValue,
                    }));
                  }}
                  shouldFormatNumber={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {formData?.classification === QUOTE_CLASSIFICATION.LTL ? (
        <div className=" space-y-1.5 w-full">
          <div className="flex justify-between items-center mb-1.5">
            <h6 className="form_label mb-0 block text-sm">
              {t('Common.Add_Dimensions')}
            </h6>
            <div className="flex items-center justify-center gap-1.5">
              <Radio
                onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH1.value)}
                id="lbs"
                value={MEASUREMENT.WEIGHT1.value}
                checked={weightMeasurement === MEASUREMENT.WEIGHT1.value}
                labelName={t('Common.Imperial_(lbs)')}
                labelHtmlFor="lbs"
                radioLabelClassName="normal-case"
              />

              <Radio
                onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH2.value)}
                checked={weightMeasurement === MEASUREMENT.WEIGHT2.value}
                value={MEASUREMENT.WEIGHT2.value}
                id="kgs"
                labelName={t('Common.Metric_(kgs)')}
                labelHtmlFor="kgs"
                radioLabelClassName="normal-case"
              />
            </div>
          </div>
          {isDimensionLoading ? (
            <div className="flex justify-center mt-4">
              <div className="skeleton bg-gray50 rounded-none w-full h-[32px]"></div>
            </div>
          ) : (
            <Items
              formData={formData}
              validForm={validForm}
              initFormData={getInitFormData(isCrossBorderOrUSA)}
              initValidForm={initValidForm}
              validateMeasurement={validateMeasurement}
              lengthMeasurement={lengthMeasurement}
              weightMeasurement={weightMeasurement}
              setFormData={setFormData}
              isDimensionLoading={isDimensionLoading}
              setValidForm={setValidForm}
              isTotalWeightManuallyChanged={isTotalWeightManuallyChanged}
              setTotalDimensionsWeight={setTotalDimensionsWeight}
              setTotalWeightValue={setTotalWeightValue}
              isLinearFootageManuallyChanged={isLinearFootageManuallyChanged}
              setTotalDimensionsLinearFootage={setTotalDimensionsLinearFootage}
            />
          )}
        </div>
      ) : (
        ''
      )}
      {serviceList.length ? (
        <div className="space-y-1.5 w-full">
          <div className="flex items-center gap-x-1.5">
            <h6 className="form_label mb-0 block text-sm">
              {t('Common.Other_Additional_Services')}
            </h6>
            <div
              className={`cursor-pointer ${isLoading ? 'custom-loading' : ''}`}
              onClick={() => setIsShowAdditionalServiceInfoModal(true)}
            >
              <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
            </div>
          </div>
          <div className="rounded-xl border border-utilityGray200 bg-gray25 shadow-sm overflow-hidden">
            {serviceTypes?.OTHER?.length ? (
              getList(serviceTypes?.OTHER)
            ) : (
              <NotFoundUI
                iconClassName="!hidden"
                title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                desc={t(
                  'QuotingHub.QuotingDashboard.No_Additional_Services_found_Please_try_again'
                )}
                containerClassName="!h-auto !my-5"
              />
            )}
          </div>
        </div>
      ) : (
        ''
      )}

      {isInbondMoreModalOpen && (
        <CommonModal
          title={t('QuotingHub.Common.In_Bond_Details')}
          handleClose={() => {
            handleCloseInbondModal();
          }}
          size={'max-w-[688px] overflow-unset'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnOnClick={() => {
            setIsInbondFormSubmitted(true);

            if (isInBondFormValid()) {
              setIsInbondMoreModalOpen(false);
              let formDataCurrent = handleServiceFormData();
              setQuoteFormData((old: any) => ({
                ...old,
                ...formData,
                services: {
                  ...old.services,
                  ...formDataCurrent,
                  serviceId: selectedServices.join(','),
                  services: selectedServices,
                },
              }));
            }
          }}
          primaryBtnDisabled={isInbondSaveDisable}
          secondaryBtnOnClick={() => {
            handleCloseInbondModal();
          }}
        >
          <div className="p-5">
            <div className="flex sm:flex-row flex-col flex-wrap gap-5 py-[12.5px] mb-5">
              {inbondTypeList.map((val: any, i) => (
                <div className="flex gap-2" key={`inbond_${i}`}>
                  <Radio
                    id={`inbond_${i}`}
                    onChangeFunc={handleChangeRadio}
                    inputName={'inbondName'}
                    value={val.value}
                    checked={inbondType === val.value}
                  />

                  <label
                    htmlFor={`inbond_${i}`}
                    className="text-textSecondary text-xs cursor-pointer font-medium"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
            <div className="w-full mb-4">
              <InputText
                inputName="inbondName"
                required={true}
                placeholder={t('QuotingHub.Common.Enter_Warehouse_or_Carrier')}
                className={`form_control ${
                  isInbondFormSubmitted && !validServicesForm.inbondName
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t(
                  'QuotingHub.Common.Warehouse_Carrier_to_cancel_US_Bond'
                )}
                labelClassName="block mb-1.5"
                value={inbondName}
                maxLength={MAX_LENGTH.CONTACT_NAME}
                onChangeFunc={(e) => {
                  setInbondName(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isInbondFormDataChanged();
                }}
              />
            </div>
            <div className="w-full mb-5">
              <InputText
                inputName="inbondAddress"
                placeholder="Enter Address"
                required={true}
                className={`form_control ${
                  isInbondFormSubmitted && !validServicesForm.inbondAddress
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t('Common.Address')}
                labelClassName="block mb-1.5"
                value={inbondAddress}
                onChangeFunc={(e) => {
                  setInbondAddress(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isInbondFormDataChanged();
                }}
              />
            </div>
            <div className="w-full mb-4">
              {getName(inbondContactMethod) !== 'Phone' ? (
                <InputText
                  inputName="inbondContactValue"
                  placeholder={
                    inbondContactMethod === 'email-address'
                      ? t('Common.Enter_Email_Address')
                      : t('Common.Enter_Fax_Number')
                  }
                  required={true}
                  maxLength={
                    inbondContactMethod === 'email-address'
                      ? MAX_LENGTH.EMAIL
                      : MAX_LENGTH.PHONE_NUMBER
                  }
                  className={`form_control ${
                    isInbondFormSubmitted &&
                    !validServicesForm.inbondContactValue
                      ? 'border border-red-500 border-solid'
                      : ''
                  }`}
                  errorText={
                    isInbondFormSubmitted &&
                    inbondContactMethod === 'email-address'
                      ? !validServicesForm.isEmailValid
                        ? true
                        : false
                      : isInbondFormSubmitted && !validServicesForm.isPhoneValid
                      ? true
                      : false
                  }
                  label={getName(inbondContactMethod)}
                  labelClassName="block mb-1.5"
                  value={inbondContactValue}
                  onChangeFunc={(e) => {
                    setInbondContactValue(e.target.value);
                    setValidServicesForm((old) => ({
                      ...old,
                      [e.target.name]: true,
                    }));
                    isInbondFormDataChanged();
                  }}
                />
              ) : (
                <PhoneInput
                  onNumberChange={handleNumberChange}
                  name="phone"
                  errors={
                    isInbondFormSubmitted &&
                    !validServicesForm.inbondContactValue
                      ? true
                      : isInbondFormSubmitted &&
                        !validServicesForm.isPhoneValid &&
                        getName(inbondContactMethod) === 'Phone'
                      ? true
                      : null
                  }
                  label={getName(inbondContactMethod)}
                  required={true}
                  onBlur={handleNumberOnBlur}
                  value={inbondContactValue || ''}
                  dropdownDelayClassname="!bottom-full !top-auto !mb-1 !mt-0"
                  onKeyPress={() => {
                    isInbondFormDataChanged();
                  }}
                />
              )}
            </div>
            <div className="flex sm:flex-row flex-col flex-wrap gap-5 py-[12.5px]">
              {inbondContactMethodList.map((val: any, i) => (
                <div className="flex gap-2" key={`inbond_contact_${i}`}>
                  <Radio
                    id={`inbond_contact_${i}`}
                    onChangeFunc={handleChangeRadio}
                    inputName={'contactMethod'}
                    value={val.value}
                    checked={inbondContactMethod === val.value}
                  />
                  <label
                    htmlFor={`inbond_contact_${i}`}
                    className="text-textSecondary text-xs cursor-pointer font-medium uppercase"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CommonModal>
      )}

      {isDangerousMoreModalOpen && (
        <CommonModal
          title={'Dangerous Goods'}
          handleClose={() => {
            handleCloseDangerousModal();
          }}
          size={'max-w-[688px]  overflow-unset'}
          secondaryBtnText="Cancel"
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnOnClick={() => {
            setIsDangerousFormSubmitted(true);

            if (isDangerousGoodsFormValid()) {
              setIsDangerousMoreModalOpen(false);
              let formDataCurrent = handleServiceFormData();
              setQuoteFormData((old: any) => ({
                ...old,
                ...formData,
                services: {
                  ...old.services,
                  ...formDataCurrent,
                  serviceId: selectedServices.join(','),
                  services: selectedServices,
                },
              }));
            }
          }}
          secondaryBtnOnClick={() => {
            handleCloseDangerousModal();
          }}
          primaryBtnDisabled={isDangerousSaveDisable}
        >
          <div className="p-5 flex flex-col md:gap-5 gap-3">
            <p className="text-grayLight600 font-normal text-xs ">
              {t('QuotingHub.QuotingDashboard.dangerous_goods_warning')}
            </p>
            <div className="flex sm:flex-row flex-col flex-wrap xxl:gap-5 xl:gap-4 gap-3 py-[12.5px] ">
              {dangerTypeList.map((val: any, i) => (
                <div className="flex gap-2" key={`danger_${i}`}>
                  <Radio
                    id={`danger_${i}`}
                    onChangeFunc={handleChangeRadio}
                    inputName={'dangerType'}
                    value={val.value}
                    checked={dangerType === val.value}
                  />
                  <label
                    htmlFor={`danger_${i}`}
                    className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 xxl:gap-5 xl:gap-4 gap-3 ">
              <InputText
                inputName="unitedNationsNumber"
                placeholder="UN0000"
                className={`form_control ${
                  !validServicesForm.unitedNationsNumber
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                required={true}
                label="UN #"
                labelClassName="block mb-1.5"
                value={unitedNationsNumber}
                maxLength={MAX_LENGTH.UN_NUMBER}
                onChangeFunc={(e) => {
                  setUnitedNationsNumber(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isDangerousFormDataChanged();
                }}
              />

              <div className="content">
                <SelectBox
                  name="packagingGroup"
                  label={t('QuotingHub.Common.Packaging_Group')}
                  labelClassName="form_label block mb-1.5"
                  id="packagingGroup"
                  className="form_control"
                  options={packagingGroupOptions}
                  onChangeFunc={(event: any) => {
                    setPackagingGroup(event.value);
                    isDangerousFormDataChanged();
                  }}
                  value={packagingGroupOptions.find(
                    (val) => val.value === packagingGroup
                  )}
                />
              </div>

              <InputText
                inputType="number"
                inputName="goodsClass"
                placeholder={t('QuotingHub.Common.Enter_Class')}
                className={`form_control ${
                  !validServicesForm.goodsClass
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t('Common.Class')}
                required={true}
                labelClassName="block mb-1.5"
                value={goodsClass}
                maxLength={MAX_LENGTH.GOODS_CLASS}
                isAllowDecimal={true}
                onChangeFunc={(e) => {
                  setGoodsClass(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isDangerousFormDataChanged();
                }}
              />
            </div>
            <div className="w-full">
              <InputText
                inputName="description"
                placeholder={t(
                  'QuotingHub.Common.Enter_Technical_Name_or_Description'
                )}
                className={`form_control ${
                  !validServicesForm.description
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t('QuotingHub.Common.Technical_Name_or_Description')}
                required={true}
                labelClassName="block mb-1.5"
                value={description}
                onChangeFunc={(e) => {
                  setDescription(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isDangerousFormDataChanged();
                }}
              />
            </div>
            <div className="w-full ">
              <InputText
                inputName="emergencyContactName"
                placeholder={t(
                  'QuotingHub.Common.Enter_24-hr_Emergency_Contact_Name'
                )}
                className={`form_control ${
                  !validServicesForm.emergencyContactName
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t('QuotingHub.Common.24-hr_Emergency_Contact_Name')}
                required={true}
                labelClassName="block mb-1.5"
                value={emergencyContactName}
                maxLength={MAX_LENGTH.CONTACT_NAME}
                onChangeFunc={(e) => {
                  setEmergencyContactName(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isDangerousFormDataChanged();
                }}
              />
            </div>
            <div className="grid lg:grid-cols-2 grid-col-1 xxl:gap-5 xl:gap-4 gap-3">
              <div className="md:flex flex-col">
                <PhoneInput
                  label
                  required
                  onNumberChange={handleDangerPhoneChange}
                  onKeyPress={() => {
                    isDangerousFormDataChanged();
                  }}
                  name="phone"
                  errors={
                    isDangerousFormSubmitted &&
                    !validServicesForm.emergencyContactNumber
                      ? true
                      : isDangerousFormSubmitted &&
                        !validServicesForm.isEmergencyPhoneValid
                      ? true
                      : null
                  }
                  value={emergencyContactNumber || ''}
                  dropdownDelayClassname="!bottom-full !top-auto !mb-1 !mt-0"
                />
              </div>
              <InputText
                inputName="emergencyContactExt"
                placeholder={t('QuotingHub.Common.Enter_Extension')}
                className="form_control"
                inputType="number"
                label={t('Twilio.Ext')}
                labelClassName="block mb-1.5"
                value={emergencyContactExt}
                isAllowZeroValue={true}
                allowZeroToEnter={true}
                maxLength={MAX_LENGTH.EXTENSION}
                onChangeFunc={(e) => {
                  setEmergencyContactExt(e.target.value);
                  isDangerousFormDataChanged();
                }}
              />
            </div>

            <InputText
              inputName="emergencyEapnbr"
              placeholder={t('QuotingHub.Common.Enter_Emergency_EAPNBR')}
              className={`form_control ${
                !validServicesForm.emergencyEapnbr
                  ? 'border border-red-500 border-solid'
                  : ''
              }`}
              label={t('QuotingHub.Common.Emergency_EAPNBR')}
              labelWrapClass="!justify-start gap-x-1.5 mb-1.5"
              labelIconRight={
                <TooltipCmp
                  message={t(
                    'QuotingHub.QuotingDashboard.Emergency_EAPNBR_tooltip'
                  )}
                  parentClassName="max-w-[269px]"
                >
                  <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                </TooltipCmp>
              }
              required={true}
              labelClassName="block mb-0"
              value={emergencyEapnbr}
              maxLength={MAX_LENGTH.EAPNBR}
              onChangeFunc={(e) => {
                setEmergencyEapnbr(e.target.value);
                isDangerousFormDataChanged();
              }}
            />
          </div>
        </CommonModal>
      )}

      {isLoadInsuranceModalOpen && (
        <CommonModal
          title={t('Common.Load_Insurance')}
          handleClose={() => {
            handleCloseLoadInsuranceModal();
          }}
          size={'max-w-[450px]'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnOnClick={() => {
            if (validServicesForm && isLoadInsuranceFormValid()) {
              setIsLoadInsuranceModalOpen(false);
            }
            setFormData((old: any) => ({
              ...old,
              insuranceCommercialValue: loadInsuranceValue,
              insuranceCurrencyType: loadInsuranceValueUnit,
              insuranceCommodity: loadInsuranceCommodity,
            }));
          }}
          secondaryBtnOnClick={() => {
            handleCloseLoadInsuranceModal();
          }}
          primaryBtnDisabled={isLoadInsuranceSaveDisable}
        >
          <div className="p-5">
            <div className="rounded-xl border border-utilityGray200 bg-gray50 p-4 flex gap-2.5 flex-col">
              <InputText
                parentClassName="flex-1"
                label={t('Common.Commercial_Value')}
                labelIconRight={
                  <div className="flex gap-2">
                    <Radio
                      id={`load_insurance_currency_cad`}
                      onChangeFunc={(e) => {
                        if (e.target.checked) {
                          setLoadInsuranceValueUnit(CURRENCY.CAD);
                        }
                        isLoadInsuranceFormDataChanged();
                      }}
                      inputName={'load_insurance_currency'}
                      value={CURRENCY.CAD}
                      checked={loadInsuranceValueUnit === CURRENCY.CAD}
                    />
                    <label
                      htmlFor={`load_insurance_currency_cad`}
                      className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                    >
                      {CURRENCY.CAD}
                    </label>
                    <Radio
                      id={`load_insurance_currency_usd`}
                      onChangeFunc={(e) => {
                        if (e.target.checked) {
                          setLoadInsuranceValueUnit(CURRENCY.USD);
                        }
                        isLoadInsuranceFormDataChanged();
                      }}
                      inputName={'load_insurance_currency'}
                      value={CURRENCY.USD}
                      checked={loadInsuranceValueUnit === CURRENCY.USD}
                    />
                    <label
                      htmlFor={`load_insurance_currency_usd`}
                      className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                    >
                      {CURRENCY.USD}
                    </label>
                  </div>
                }
                labelClassName="block mb-1.5"
                inputType="number"
                inputName="loadInsuranceValue"
                required={true}
                placeholder={t('QuotingHub.Common.Enter_commercial_value')}
                className={`form_control ${
                  !validServicesForm.isLoadInsuranceValid
                    ? 'border border-red-500 border-solid pr-8'
                    : ''
                }`}
                value={loadInsuranceValue}
                shouldFormatNumber={true}
                isAllowDecimal={true}
                maxLength={6}
                onChangeFunc={(e) => {
                  const value = e.target.value;
                  setLoadInsuranceValue(value);
                  setValidServicesForm((old) => ({
                    ...old,
                    isLoadInsuranceValid: true,
                  }));
                  isLoadInsuranceFormDataChanged();
                }}
                onFocus={() => {
                  if (loadInsuranceValue === 0) {
                    setLoadInsuranceValue('');
                  }
                }}
              />

              <InputText
                parentClassName="flex-1"
                label={t('Common.Commodity')}
                labelClassName="block mb-1.5"
                inputType="text"
                inputName="commodity"
                required={true}
                placeholder={t('QuotingHub.Common.Enter_Commodity')}
                className={`form_control ${
                  !validServicesForm.isLoadInsuranceCommodityValid
                    ? 'border border-red-500 border-solid pr-8'
                    : ''
                }`}
                maxLength={MAX_LENGTH.COMMODITY}
                value={loadInsuranceCommodity}
                onChangeFunc={(e) => {
                  setLoadInsuranceCommodity(e.target.value);
                  setValidServicesForm((old) => ({
                    ...old,
                    isLoadInsuranceCommodityValid: true,
                  }));
                  isLoadInsuranceFormDataChanged();
                }}
              />
            </div>
          </div>
        </CommonModal>
      )}

      {action.tailgate && (
        <ConfirmModal
          title={t('QuotingHub.Common.Tailgate_Over_Dimensions')}
          description={t('QuotingHub.QuotingDashboard.tailgate_warning', {
            length: FOOT,
            weight:
              weightMeasurement === MEASUREMENT.WEIGHT1.value
                ? `${LBS.MAX_WEIGHT}lbs`
                : `${KGS.MAX_WEIGHT}kgs`,
          })}
          button1={t('Common.confirm_yes')}
          button2={t('Common.Modify_Selection')}
          handleClose={handleModalClose}
        />
      )}

      {action.totalWeightMismatch && isValidDimensions()?.isValidForm && (
        <>
          <CommonModal
            title={<p>&nbsp;</p>}
            modalHeaderClass="border-b-0"
            modalFooterClass="border-t-0"
            handleClose={handleWeightModalClose(false)}
            size={'max-w-[420px]'}
            primaryBtnText={`Keep as ${totalDimensionsWeight} ${
              weightMeasurement === MEASUREMENT.WEIGHT1.value ? 'lbs' : 'kgs'
            }`}
            secondaryBtnText="Review Dimensions"
            secondaryBtnOnClick={handleWeightModalClose(false)}
            primaryBtnOnClick={handleWeightModalClose(true)}
          >
            <div className="px-5 pt-0.5 pb-[18px] space-y-1">
              <h6 className="text-textSecondary text-lg font-semibold">
                {t('QuotingHub.QuotingDashboard.Total_Weight_Mismatch')}
              </h6>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Total_Weight_Mismatch')}
              </p>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Review_Dimensions_Keep')}{' '}
                <span className="font-semibold text-primary">
                  {totalDimensionsWeight
                    ? `${totalDimensionsWeight} ${
                        weightMeasurement === MEASUREMENT.WEIGHT1.value
                          ? 'lbs'
                          : 'kgs'
                      }`
                    : ''}
                </span>
                ?
              </p>
            </div>
          </CommonModal>
        </>
      )}

      {action.linearFootageMismatch && isValidDimensions()?.isValidForm && (
        <>
          <CommonModal
            title={<p>&nbsp;</p>}
            modalHeaderClass="border-b-0"
            modalFooterClass="border-t-0"
            handleClose={handleLinearFootageModalClose(false)}
            size={'max-w-[420px]'}
            primaryBtnText={`Keep as ${totalDimensionsLinearFootage} ft`}
            secondaryBtnText="Review Dimensions"
            secondaryBtnOnClick={handleLinearFootageModalClose(false)}
            primaryBtnOnClick={handleLinearFootageModalClose(true)}
          >
            <div className="px-5 pt-0.5 pb-[18px] space-y-1">
              <h6 className="text-textSecondary text-lg font-semibold">
                {t('QuotingHub.QuotingDashboard.Linear_Footage_Mismatch')}
              </h6>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Linear_Footage_Mismatch_desc')}
              </p>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Review_Dimensions_Keep')}{' '}
                <span className="font-semibold text-primary">
                  {totalDimensionsLinearFootage
                    ? `${totalDimensionsLinearFootage} ft`
                    : ''}
                </span>
                ?
              </p>
            </div>
          </CommonModal>
        </>
      )}

      {action.unusual && (
        <ConfirmModal
          title={t('QuotingHub.QuotingDashboard.Unusual_selection')}
          description={t('QuotingHub.QuotingDashboard.Unusual_selection_desc')}
          button1={t('Common.confirm_yes')}
          button2={t('Common.Modify_Selection')}
          handleClose={handleModalClose}
        />
      )}

      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={
            serviceTypes?.OTHER?.filter(
              (val: any) =>
                quoteFormData?.classification == QUOTE_CLASSIFICATION.FTL ||
                val.slug === 'load_insurance' ||
                (quoteFormData?.classification !== QUOTE_CLASSIFICATION.FTL &&
                  val.loadLinkTerm !== null)
            ) || []
          }
          title={t('Common.Other_Additional_Services')}
        />
      )}
    </>
  );
};

export default Dimensions;
