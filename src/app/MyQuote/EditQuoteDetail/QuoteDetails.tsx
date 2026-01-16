import { Edit02, InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import parsePhoneNumberFromString, { CountryCode } from 'libphonenumber-js';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
// import AdditionalServiceModal from 'src/app/QuotingHub/Common/modals/AdditionalServiceModal';
import AdditionalServiceInfoModal from 'src/app/AddressBook/Modals/AdditionalServiceInfoModal';
import AlertMessage from 'src/components/AlertMessage';
import CheckBox from 'src/components/CheckBox';
import CommonModal from 'src/components/CommonModal';
import ConfirmModal from 'src/components/ConfirmModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TabButton from 'src/components/TabButton';
import TooltipCmp from 'src/components/TooltipCmp';
import {
  CURRENCY,
  FOOT,
  KGS,
  LBS,
  MAX_LENGTH,
  MEASUREMENT,
  QUOTE_CLASSIFICATION,
  REGULAR_EXPRESSION_NEW,
} from 'src/constants/common';
// import { BasicContext } from 'src/context/BasicContext';
import { RootState } from 'src/redux/store';
import { formatLinearFootage } from 'src/utils/CommonFunctions';

import {
  inbondTypeList,
  dangerTypeList,
  inbondContactMethodList,
  packagingGroupOptions,
} from './editQuoteDetail.const';
import { isValidQuoteDetail } from './validation.helpers';

interface IFormData {
  linearFootage: string | number | undefined;
  totalWeight: string | number | undefined;
  classification: string | null;
  primaryEquipmentType: any;
  primaryEquipmentTypeFullName: any[];
  secondaryEquipmentTypeFullNames: any[];
  secondaryEquipmentTypes: any[];
}
const initServiceValidForm = {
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
  emergencyEapnbr: true,
  isEmergencyPhoneValid: true,
  declaredValue: true,
  isLoadInsuranceValid: true,
  isLoadInsuranceCommodityValid: true,
};

const initFormData: IFormData = {
  linearFootage: '',
  totalWeight: '',
  classification: '',
  primaryEquipmentType: '',
  primaryEquipmentTypeFullName: [],
  secondaryEquipmentTypeFullNames: [],
  secondaryEquipmentTypes: [],
};

const initAction = {
  tailgate: false,
  unusual: false,
};

const initValidForm = {
  totalWeight: true,
  linearFootage: true,
  totalWeightMax: true,
  totalWeightMin: true,
  linearFootageMax: true,
  linearFootageMin: true,
  primaryEquipmentType: true,
};

interface IProps {
  tabArray: any;
  setSubmitAction: any;
  updateQuoteDetail: any;
  setQuoteFormData: any;
  quoteFormData: any;
  quoteId: any;
  isQuoteLoading: any;
  activeTab: any;
  setActiveTab: any;
  quoteData: any;
  isUpdateLoading: any;
  setIsUpdateLoading: any;
  handleClose: any;
  serviceTypes: any;
  isEquipmentTypeLoading: any;
  equipmentTypeOptions: any;
  validFormDetail: any;
  isViewQuote: any;
  setIsDisplayDimensionsDetail: any;
  isServiceLoading: any;
  setIsLinearFootageManuallyChanged: any;
  setIsTotalWeightManuallyChanged: any;
  totalWeightValue: any;
  weightMeasurement: any;
  setWeightMeasurement: any;
  linearFootageValue: any;
  setLinearFootageValue: any;
  isEditQuoteDisabled: boolean;
  setIsEditQuoteDisabled: any;
  isEditQuoteFormDataChanged: any;
  isStatusWonOrLost?: boolean;
}

/* eslint-disable max-lines-per-function */
const QuoteDetails = ({
  tabArray,
  setSubmitAction,
  updateQuoteDetail,
  setQuoteFormData,
  quoteFormData,
  quoteId,
  isQuoteLoading,
  activeTab,
  setActiveTab,
  quoteData,
  isUpdateLoading,
  setIsUpdateLoading,
  handleClose,
  serviceTypes,
  isEquipmentTypeLoading,
  equipmentTypeOptions,
  validFormDetail,
  isViewQuote = false,
  setIsDisplayDimensionsDetail = () => {},
  isServiceLoading,
  setIsLinearFootageManuallyChanged,
  setIsTotalWeightManuallyChanged,
  totalWeightValue,
  weightMeasurement,
  linearFootageValue,
  setLinearFootageValue,
  isEditQuoteDisabled,
  setIsEditQuoteDisabled,
  isEditQuoteFormDataChanged,
  isStatusWonOrLost = false,
}: IProps) => {
  const { currency } = useSelector((data: RootState) => data.basic);

  const [formData, setFormData] = useState<IFormData>({
    ...initFormData,
    ...quoteFormData.addressDetail,
    linearFootage: quoteFormData.addressDetail?.linearFootage || '',
  });
  const [validForm, setValidForm] = useState(initValidForm);
  const [validServicesForm, setServicesValidForm] =
    useState(initServiceValidForm);
  const [selectedServices, setSelectedServices] = useState<number[]>(
    quoteFormData?.services?.services ?? []
  );

  const [isLoading, setIsLoading] = useState(isQuoteLoading);
  const [isLFManuallyChanged, setIsLFManuallyChanged] = useState(false);
  const [isTWManuallyChanged, setIsTWManuallyChanged] = useState(false);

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

  const [isDangerousMore, setIsDangerousMore] = useState<boolean>(false);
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
  const [isInbondFormSubmitted, setIsInbondFormSubmitted] =
    useState<boolean>(false);
  const [emergencyContactExt, setEmergencyContactExt] = useState<string>('');
  const [isDangerousSaveDisable, setIsDangerousSaveDisable] =
    useState<boolean>(true);
  const [description, setDescription] = useState<string>('');
  // const { currency } = useContext(BasicContext);
  // const { currency } = useAddressDetails(BasicContext);
  const [declaredValueUnit, setDeclaredValueUnit] = useState(currency);
  const [action, setAction] = useState(initAction);
  const [isValid] = useState(true);
  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(true);

  const [isLoadInsurance, setIsLoadInsurance] = useState<boolean>(false);
  const [loadInsuranceValue, setLoadInsuranceValue] = useState<any>(
    quoteFormData?.addressDetail?.insuranceCommercialValue ?? ''
  );
  const [loadInsuranceCommodity, setLoadInsuranceCommodity] = useState<string>(
    quoteFormData?.addressDetail?.insuranceCommodity ?? ''
  );
  const [loadInsuranceValueUnit, setLoadInsuranceValueUnit] = useState(
    quoteFormData?.addressDetail?.insuranceCurrencyType ??
      currency ??
      CURRENCY.CAD
  );
  const [loadInsuranceValueWithUnit, setLoadInsuranceValueWithUnit] = useState({
    loadInsuranceValueCAD: 0,
    loadInsuranceValueUSD: 0,
  });
  const [isLoadInsuranceModalOpen, setIsLoadInsuranceModalOpen] =
    useState<boolean>(false);
  const [isLoadInsuranceSaveDisable, setIsLoadInsuranceSaveDisable] =
    useState<boolean>(true);

  const { t } = useTranslation();

  useEffect(() => {
    // Sync selectedServices with quoteFormData
    if (quoteFormData?.services?.services) {
      setSelectedServices(quoteFormData.services.services);
    }
  }, [quoteFormData?.services?.services]);

  useEffect(() => {
    setSubmitAction((old: any) => ({
      ...old,
      isUpdateQuoteDetail: true,
    }));

    if (validFormDetail) {
      setValidForm({ ...validForm, ...validFormDetail });
    }

    let serviceForm = quoteFormData.services;
    setAllowHandleChecked(false);

    if (serviceForm) {
      if (serviceForm?.inbond) {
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
        setDangerType(serviceForm.dangerGoodsType);
        setPackagingGroup(serviceForm.packagingGroup);
        setUnitedNationsNumber(serviceForm.unitedNationsNumber);
        setGoodsClass(serviceForm.goodsClass);
        setEmergencyContactName(serviceForm.emergencyContactName);
        setEmergencyContactNumber(serviceForm.emergencyContactNumber);
        setEmergencyEapnbr(serviceForm.emergencyEapnbr ?? '1-888-CAN-UTEC');
        setEmergencyContactExt(serviceForm.emergencyContactExt);
        setDescription(serviceForm.description);
      }

      if (serviceForm?.isLoadInsurance) {
        setLoadInsuranceValueWithUnit({
          ...loadInsuranceValueWithUnit,
          ...{
            loadInsuranceValueCAD:
              quoteFormData?.addressDetail?.insuranceCurrencyType === 0
                ? quoteFormData?.addressDetail?.insuranceCommercialValue
                : '',
            loadInsuranceValueUSD:
              quoteFormData?.addressDetail?.insuranceCurrencyType === 1
                ? quoteFormData?.addressDetail?.insuranceCommercialValue
                : '',
          },
        });
      }
    }
  }, [validFormDetail]);

  useEffect(() => {
    if (!allowHandleChecked && !(isLoading || isUpdateLoading)) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked, isLoading, isUpdateLoading]);

  useEffect(() => {
    if (isInbondMore && allowHandleChecked) {
      setIsInbondMoreModalOpen(true);
    }
  }, [isInbondMore, allowHandleChecked]);

  useEffect(() => {
    if (isLoadInsurance && allowHandleChecked) {
      setLoadInsuranceValue('');
      setLoadInsuranceCommodity('');
      setIsLoadInsuranceModalOpen(true);
    }
  }, [isLoadInsurance, allowHandleChecked]);

  useEffect(() => {
    if (isDangerousMore && allowHandleChecked) {
      setIsDangerousMoreModalOpen(true);
    }
  }, [isDangerousMore, allowHandleChecked]);

  const isDangerousGoodsFormValid = () => {
    let valid = true;
    const validFormData = {
      unitedNationsNumber: true,
      goodsClass: true,
      description: true,
      emergencyContactName: true,
      emergencyEapnbr: true,
      emergencyContactNumber: true,
      isEmergencyPhoneValid: true,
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

      if (emergencyEapnbr === '' || emergencyEapnbr === null) {
        validFormData.emergencyEapnbr = false;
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
    }

    setServicesValidForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const getQuoteInfo = () => {
    setAllowHandleChecked(false);

    if (!isQuoteLoading && !isLoading) {
      const { addressDetails } = quoteData;

      if (addressDetails) {
        setFormData((old: any) => ({
          ...old,
          ...quoteFormData.addressDetail,
        }));
      }
    }
  };

  useEffect(() => {
    if (quoteId && !isLoading) {
      getQuoteInfo();
    }
  }, [quoteId, isLoading]);

  useEffect(() => {
    if (
      !isLFManuallyChanged &&
      quoteFormData?.addressDetail?.linearFootage !== formData.linearFootage
    ) {
      setFormData((prev) => ({
        ...prev,
        linearFootage: quoteFormData.addressDetail?.linearFootage || '',
      }));
    }
  }, [
    quoteFormData.addressDetail?.linearFootage,
    isLFManuallyChanged,
    formData.linearFootage,
  ]);

  useEffect(() => {
    if (
      !isTWManuallyChanged &&
      quoteFormData?.addressDetail?.totalWeight !== formData.totalWeight
    ) {
      setFormData((prev) => ({
        ...prev,
        totalWeight: quoteFormData.addressDetail?.totalWeight || '',
      }));
    }
  }, [
    quoteFormData.addressDetail?.totalWeight,
    isTWManuallyChanged,
    formData.totalWeight,
  ]);

  useEffect(() => {
    setQuoteFormData((old: any) => ({
      ...old,

      services: {
        ...old.services,
        services: selectedServices,
      },
    }));
  }, [selectedServices]);

  // Check if inbond form data has changed
  const isInbondFormDataChanged = () => {
    if (isInbondSaveDisable) {
      setIsInbondSaveDisable(false);
    }
  };

  // Reset inbond form data
  const resetInbondFormData = () => {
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

    setServicesValidForm(initServiceValidForm);
    setIsInbondMore(false);
    setIsInbondMoreModalOpen(false);
    setIsInbondSaveDisable(true);
    setIsInbondFormSubmitted(false);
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
    setServicesValidForm(initServiceValidForm);
    setIsLoadInsurance(false);
    setIsLoadInsuranceModalOpen(false);
    setIsLoadInsuranceSaveDisable(true);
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
    setServicesValidForm(initServiceValidForm);
    setIsDangerousFormSubmitted(false);
    setUnitedNationsNumber('');
    setGoodsClass('');
    setDangerType(dangerTypeList[0].value);
    setDescription('');
    setEmergencyContactName('');
    setEmergencyEapnbr('1-888-CAN-UTEC');
    setEmergencyContactNumber('');
    setEmergencyContactExt('');
    setIsDangerousMore(false);
    setIsDangerousMoreModalOpen(false);
    setIsDangerousSaveDisable(true);
  };

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    if (checked) {
      setSelectedServices((old: any) => [...old, value]);

      if (e.target.name === 'in-bond') {
        setIsInbondMore(true);
        setAllowHandleChecked(true);
      }

      if (e.target.name === 'excess_valuation') {
        setIsDeclaredValueMore(true);
      }

      if (e.target.name === 'dangerous_goods') {
        setIsDangerousMore(true);
        setAllowHandleChecked(true);
      }

      if (e.target.name === 'load_insurance') {
        setIsLoadInsurance(true);
        setAllowHandleChecked(true);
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

      if (e.target.name === 'excess_valuation') {
        setIsDeclaredValueMore(false);
      }

      if (e.target.name === 'load_insurance') {
        setIsLoadInsurance(false);
      }
    }
    isEditQuoteFormDataChanged();
  };

  const EDITABLE_SERVICES_SLUGS = [
    'in-bond',
    'load_insurance',
    'dangerous_goods',
  ];

  const handleEditService = (service: any) => () => {
    if (service?.slug === 'in-bond') {
      setIsInbondMoreModalOpen(true);
    } else if (service?.slug === 'load_insurance') {
      // Update values from quoteFormData when opening edit modal
      setLoadInsuranceValue(
        quoteFormData?.addressDetail?.insuranceCommercialValue ?? ''
      );
      setLoadInsuranceCommodity(
        quoteFormData?.addressDetail?.insuranceCommodity ?? ''
      );
      setLoadInsuranceValueUnit(
        quoteFormData?.addressDetail?.insuranceCurrencyType ??
          currency ??
          CURRENCY.CAD
      );
      setIsLoadInsuranceModalOpen(true);
      setIsLoadInsuranceSaveDisable(true);
    } else if (service?.slug === 'dangerous_goods') {
      setIsDangerousMoreModalOpen(true);
    }
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap -m-1">
      {data.map((val: any) =>
        quoteFormData?.addressDetail?.classification ===
          QUOTE_CLASSIFICATION.FTL ||
        val?.slug === 'load_insurance' ||
        (quoteFormData?.addressDetail?.classification !==
          QUOTE_CLASSIFICATION.FTL &&
          val.loadLinkTerm !== null) ? (
          <div className="flex  p-1 w-1/3" key={`service_${val.id}`}>
            <CheckBox
              id={`service_${val.id}`}
              onChangeFunc={handleChange}
              name={val.slug}
              value={val.id}
              checked={selectedServices.includes(Number(val.id))}
              parentClassName="mt-px"
              disabled={isViewQuote}
            />
            <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5 flex-1">
              <label
                htmlFor={`service_${val.id}`}
                className={`leading-4 text-textSecondary text-xs font-medium truncate cursor-pointer ${
                  isViewQuote ? '!cursor-not-allowed' : ''
                } `}
              >
                {val.name}
              </label>
              {selectedServices.includes(Number(val.id)) &&
              EDITABLE_SERVICES_SLUGS.includes(val.slug) ? (
                <Edit02
                  className="ml-2 w-4 h-4 cursor-pointer flex-none hover:text-primary"
                  onClick={handleEditService(val)}
                />
              ) : null}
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

  const isLoadInsuranceFormValid = () => {
    let valid = true;
    const validFormData = {
      isLoadInsuranceValid: true,
      isLoadInsuranceCommodityValid: true,
    };

    if (!loadInsuranceValue || loadInsuranceValue === '0') {
      validFormData.isLoadInsuranceValid = false;
      valid = false;
    }

    if (!loadInsuranceCommodity) {
      validFormData.isLoadInsuranceCommodityValid = false;
      valid = false;
    }

    setServicesValidForm((old) => ({ ...old, ...validFormData }));

    return valid;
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
        const emailRegex = REGULAR_EXPRESSION_NEW.EMAIL;
        validFormData.inbondContactValue = true;

        if (getName(inbondContactMethod) === 'Email') {
          if (emailRegex.test(inbondContactValue)) {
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

    setServicesValidForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const handleChangeRadio = (e: any) => {
    let { value, name } = e.target;
    setInbondContactValue('');

    if (name === 'contactMethod') {
      setServicesValidForm((old) => ({
        ...old,
        inbondName: true,
        inbondAddress: true,
        inbondContactValue: true,
        unitedNationsNumber: true,
        isEmailValid: true,
        isPhoneValid: true,
      }));

      setIsInbondFormSubmitted(false);

      setInbondContactMethod(value);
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
    var validFormData = {
      phone: true,
      isPhoneValid: true,
      inbondContactValue: true,
    };

    if (phone === '') {
      if (isInbondFormSubmitted) {
        validFormData.phone = false;
        validFormData.isPhoneValid = false;
        validFormData.inbondContactValue = false;
      }
    } else {
      validFormData.isPhoneValid = isPhoneValid;
    }

    setServicesValidForm((old) => ({ ...old, ...validFormData }));
  };

  const handleDangerPhoneChange = (
    country: CountryCode,
    phone: string,
    code: string,
    isPhoneValid: boolean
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
      validFormData.isEmergencyPhoneValid = isPhoneValid;
    }

    setServicesValidForm({ ...validServicesForm, ...validFormData });
  };

  const isFormValid = () => {
    let quoteDetailValidObj = isValidQuoteDetail(quoteFormData?.addressDetail);
    setValidForm({ ...validForm, ...quoteDetailValidObj?.validFormData });

    return quoteDetailValidObj?.valid;
  };

  useEffect(() => {
    setQuoteFormData((old: any) => ({
      ...old,
      addressDetail: {
        ...old.addressDetail,
        ...formData,
      },
    }));
  }, [formData]);

  const validation = () => {
    let valid = true;
    const validFormData = {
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
      isEmergencyPhoneValid: true,
      declaredValue: true,
      isLoadInsuranceValid: true,
      isLoadInsuranceCommodityValid: true,
      emergencyEapnbr: true,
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
    setServicesValidForm(validFormData);

    return valid;
  };

  const handleQuoteFormData = () => {
    let formDataCurrent: any = {
      services: selectedServices,
      quoteId: parseInt(quoteId),
      serviceId: selectedServices.join(','),
      isDangerousMore: isDangerousMore,
      isInbondMore: isInbondMore,
      isDeclaredValueMore: isDeclaredValueMore,
    };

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
      formDataCurrent.emergencyContactExt = emergencyContactExt ?? '';
      formDataCurrent.emergencyEapnbr = emergencyEapnbr ?? '';
    }

    if (isDeclaredValueMore) {
      formDataCurrent.declaredValue = declaredValue;
      formDataCurrent.isDeclaredValue = isDeclaredValueMore;
      formDataCurrent.currency = declaredValueUnit;
    }

    const updatedAddressDetail =
      (loadInsuranceValue !== 0 && loadInsuranceValue !== null) ||
      loadInsuranceCommodity !== ''
        ? {
            ...formData,
            insuranceCommercialValue: loadInsuranceValue,
            insuranceCurrencyType: loadInsuranceValueUnit,
            insuranceCommodity: loadInsuranceCommodity,
          }
        : { ...formData };

    setQuoteFormData((old: any) => ({
      ...old,
      addressDetail: {
        ...old.addressDetail,
        ...updatedAddressDetail,
      },
      services: {
        ...old.services,
        ...formDataCurrent,
      },
    }));
  };

  useEffect(() => {
    handleQuoteFormData();
  }, [formData, activeTab]);

  const handleSubmit = (event: any) => {
    event?.preventDefault();

    if (isViewQuote) {
      setIsEditQuoteDisabled(true);
      setIsDisplayDimensionsDetail(false);
    } else {
      if (!isFormValid() || !validation()) {
        return true;
      }
      setIsLoading(false);
      setIsUpdateLoading(true);
      handleQuoteFormData();

      if (activeTab === 'quote_detail') {
        setTimeout(() => {
          updateQuoteDetail();
        }, 100);
      }
    }
  };

  const handleModalClose = useCallback(
    (status: boolean) => () => {
      setAction(initAction);

      if (status) {
        updateQuoteDetail();
      } else {
        setIsUpdateLoading(false);
      }
    },
    [action]
  );

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  const handleLinearFootageBlur = (value: any) => {
    if (!isNaN(value) && value > 0) {
      const roundedValue = formatLinearFootage(value);

      setLinearFootageValue(roundedValue);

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

  return (
    <>
      <CommonModal
        title={
          isViewQuote
            ? t('QuotingHub.Common.View_Quote_Details')
            : t('QuotingHub.Common.Edit_Quote_Details')
        }
        handleClose={handleClose}
        size={' max-w-[745px] h-[85vh] '}
        primaryBtnText={
          isStatusWonOrLost
            ? ''
            : isViewQuote
            ? t('Common.Edit')
            : t('Common.Save_Changes')
        }
        secondaryBtnText={t('Common.Cancel')}
        primaryBtnDisabled={isLoading || isUpdateLoading || isEditQuoteDisabled}
        primaryBtnLoading={isUpdateLoading}
        primaryBtnOnClick={handleSubmit}
        secondaryBtnOnClick={handleClose}
      >
        <div className="px-5 pb-5 space-y-4 [&>div:nth-child(2)]:!mt-0">
          <TabButton
            tabParentClassName="sticky pt-5  pb-4 top-0 bg-white z-[2] -mx-px"
            parentClassName={`w-full ${isLoading ? 'custom-loading' : ''}`}
            className={`flex-1 ${!isValid ? '!cursor-not-allowed' : ''}`}
            tabArray={tabArray.filter((e: any) => e.isAllow)}
            isActive={activeTab}
            isTab={true}
            handleOnClick={(e: any) => {
              if (isValid) setActiveTab(e.target.dataset.value);
            }}
          />

          {!validForm.totalWeightMax || !validForm.linearFootageMax ? (
            <div className="space-y-2 ">
              {!validForm.totalWeightMax && (
                <AlertMessage
                  label={t(
                    'QuotingHub.QuotingDashboard.Total_weight_max_error'
                  )}
                  style="error"
                />
              )}
              {!validForm.linearFootageMax && (
                <AlertMessage
                  label={t(
                    'QuotingHub.QuotingDashboard.Linear_footage_max_error'
                  )}
                  style="error"
                />
              )}
            </div>
          ) : (
            false
          )}

          <div className="space-y-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('Common.Load_Details')}
            </h6>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2">
              <>
                <InputText
                  parentClassName="flex-1"
                  inputWrapClass={`${isLoading ? 'custom-loading' : ''} ${
                    isViewQuote ? 'transparent-disabled-input' : ''
                  }`}
                  label={t('Common.Total_Weight')}
                  inputName="totalWeight"
                  inputType="number"
                  isAllowDecimal={true}
                  maxLength={6}
                  placeholder={t('QuotingHub.Common.Enter_total_weight')}
                  labelClassName="mb-1.5 block"
                  className={`${
                    !validForm?.totalWeight
                      ? 'border border-red-500 border-solid'
                      : ''
                  }`}
                  value={formData.totalWeight ?? totalWeightValue}
                  shouldFormatNumber={true}
                  inputValueUnitType={weightMeasurement?.toLowerCase()}
                  required
                  onChangeFunc={(e) => {
                    const newValue = e?.target?.value;

                    if (Number(newValue) >= 0 || newValue === '') {
                      setFormData((old: any) => ({
                        ...old,
                        totalWeight: newValue,
                      }));

                      if (newValue > 0) {
                        setIsTotalWeightManuallyChanged(true);
                      } else {
                        setIsTotalWeightManuallyChanged(false);
                      }
                    } else {
                      setIsTotalWeightManuallyChanged(false);
                    }

                    setValidForm((old) => ({
                      ...old,
                      totalWeight: true,
                      totalWeightMin: newValue > 0 || newValue === '',
                      totalWeightMax: newValue <= 100000,
                    }));
                    setIsTWManuallyChanged(true);
                    isEditQuoteFormDataChanged();
                  }}
                  errorText={
                    !validForm.totalWeightMin
                      ? true
                      : !validForm.totalWeightMax
                      ? true
                      : ''
                  }
                  isShowDisableClass={false}
                  disabled={isViewQuote}
                />
                {formData?.classification === QUOTE_CLASSIFICATION.LTL ||
                formData?.classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
                  <InputText
                    parentClassName="flex-1"
                    inputWrapClass={`${isLoading ? 'custom-loading' : ''} ${
                      isViewQuote ? 'transparent-disabled-input' : ''
                    }`}
                    label={t(
                      'QuotingHub.QuotingDashboard.Linear_Footage_(Auto-calc)'
                    )}
                    inputName="linearFootage"
                    inputType="number"
                    className={`${
                      !validForm?.linearFootage
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    placeholder={t('QuotingHub.Common.Enter_linear_footage')}
                    labelClassName="mb-1.5 block"
                    value={linearFootageValue ?? formData.linearFootage}
                    required={
                      formData?.classification !== QUOTE_CLASSIFICATION.FTL
                    }
                    shouldFormatNumber={true}
                    maxLength={2}
                    onChangeFunc={(event) => {
                      let val = event?.target?.value;

                      if (/^\d*\.?\d*$/.test(val)) {
                        setValidForm((prev) => ({
                          ...prev,
                          linearFootage: true,
                          linearFootageMin: val > 0 || val === '',
                        }));

                        setLinearFootageValue(val);
                        setFormData((old: any) => ({
                          ...old,
                          linearFootage: val,
                        }));

                        setQuoteFormData((prev: any) => ({
                          ...prev,
                          addressDetail: {
                            ...prev.addressDetail,
                            linearFootage: val,
                          },
                        }));

                        setIsLinearFootageManuallyChanged(true);
                        setIsLFManuallyChanged(true);
                        isEditQuoteFormDataChanged();
                      }
                    }}
                    onBlur={(event) => {
                      let value = event.target.value
                        ? parseFloat(event.target.value)
                        : 0;

                      if (event?.target?.value) {
                        if (value > 53) {
                          value = 53;
                        }
                        handleLinearFootageBlur(value);
                      }
                      setValidForm((prev) => ({
                        ...prev,
                        linearFootage: true,
                        linearFootageMin: value > 0,
                        linearFootageMax: value <= 53,
                      }));
                    }}
                    inputValueUnitType="ft"
                    errorText={
                      !validForm.linearFootageMin
                        ? true
                        : !validForm.linearFootageMax
                        ? true
                        : ''
                    }
                    disabled={isViewQuote}
                    isShowDisableClass={false}
                  />
                ) : (
                  false
                )}
              </>
            </div>
          </div>
          <div className="space-y-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('QuotingHub.QuotingDashboard.Equipment_Types')}
            </h6>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 space-y-3">
              {formData?.classification === QUOTE_CLASSIFICATION.FTL ||
              formData?.classification === QUOTE_CLASSIFICATION.LTL ||
              formData?.classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
                <SelectBox
                  parentClassName="w-full min-w-[166px] flex-1 transparent-disabled-select"
                  classComp={`!bg-white`}
                  required
                  name="primaryEquipmentType"
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Select_eqpt_type'
                  )}
                  label={t(
                    'QuotingHub.QuotingDashboard.Select_a_Primary_Equipment_Type'
                  )}
                  labelClassName="form_label mb-1.5 block"
                  options={equipmentTypeOptions}
                  isDisabled={isViewQuote}
                  value={equipmentTypeOptions.find(
                    (item: any) => formData.primaryEquipmentType === item.value
                  )}
                  isLoading={isEquipmentTypeLoading}
                  isMultipleSelection={false}
                  onChangeFunc={(event: any) => {
                    setValidForm((old: any) => ({
                      ...old,
                      primaryEquipmentType: true,
                    }));

                    const secondaryEquipmentTypesWithOutPrimary =
                      formData?.secondaryEquipmentTypes?.length > 0
                        ? formData?.secondaryEquipmentTypes?.filter(
                            (set: any) => set !== event?.value
                          )
                        : [];
                    const secondaryEquipmentTypeFullNamesWithOutPrimary =
                      formData?.secondaryEquipmentTypeFullNames?.length > 0
                        ? formData?.secondaryEquipmentTypeFullNames?.filter(
                            (setf: any) => setf !== event?.label
                          )
                        : [];
                    setFormData((old: any) => ({
                      ...old,
                      primaryEquipmentType: event?.value,
                      primaryEquipmentTypeFullName: event?.label,
                      secondaryEquipmentTypes:
                        secondaryEquipmentTypesWithOutPrimary,
                      secondaryEquipmentTypeFullNames:
                        secondaryEquipmentTypeFullNamesWithOutPrimary,
                    }));
                    isEditQuoteFormDataChanged();
                  }}
                  errorText={!validForm.primaryEquipmentType ? true : false}
                />
              ) : (
                false
              )}

              {formData?.classification === QUOTE_CLASSIFICATION.FTL ||
              formData?.classification === QUOTE_CLASSIFICATION.LTL ||
              formData?.classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
                <SelectBox
                  // SelectDropdownWrapClass="multi-select-v2-dropdown"
                  parentClassName="w-full min-w-[166px] flex-1 multi-select-v2 transparent-disabled-select"
                  classComp={`!bg-white`}
                  // selectValueMainClass="multi-select-v2-value"
                  isClearable
                  name="secondaryEquipmentTypes"
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Select_eqpt_type'
                  )}
                  label={t(
                    'QuotingHub.QuotingDashboard.Select_a_Secondary_Equipment_Types'
                  )}
                  labelClassName="form_label mb-1.5 block"
                  isDisabled={isViewQuote}
                  options={equipmentTypeOptions.filter(
                    (eto: any) => eto.value !== formData.primaryEquipmentType
                  )}
                  value={formData.secondaryEquipmentTypes
                    ?.map((val: any) => {
                      const findValue = equipmentTypeOptions.find(
                        (v: any) => v.value === val
                      );

                      if (findValue) {
                        return findValue;
                      }

                      return null;
                    })
                    ?.filter(Boolean)}
                  isLoading={isEquipmentTypeLoading}
                  isMultipleSelection={true}
                  // closeMenuOnSelect={false}
                  onChangeFunc={(event: any) => {
                    const newValue = event.map((e: any) => e.value);
                    const newLabel = event.map((e: any) => e.label);
                    setFormData((old) => ({
                      ...old,
                      secondaryEquipmentTypes: newValue,
                      secondaryEquipmentTypeFullNames: newLabel,
                    }));
                    isEditQuoteFormDataChanged();
                  }}
                  // isMenuOpenManually={isMenuOpenManually}
                  // onClearFunc={() => {
                  //   setIsMenuOpenManually(false);
                  //   setTimeout(() => {
                  //     setIsMenuOpenManually(true);
                  //   }, 100);
                  // }}
                  // isMultipleEquipmentType={true}
                  // maxVisibleValues={8}
                />
              ) : (
                false
              )}
            </div>
          </div>

          <>
            <div className="space-y-1.5">
              <div className="flex items-center gap-x-1.5 mb-1.5">
                <h6 className="text-textSecondary text-xs font-medium">
                  {t('Common.Other_Additional_Services')}
                </h6>
                <div
                  className={`cursor-pointer ${
                    isServiceLoading ? 'custom-loading' : ''
                  }`}
                  onClick={() => {
                    setIsShowAdditionalServiceInfoModal(true);
                  }}
                >
                  <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                </div>
              </div>

              <div className="rounded-lg border border-utilityGray200 bg-gray25 shadow-sm p-3">
                {!isServiceLoading && serviceTypes.OTHER?.length ? (
                  getList(serviceTypes.OTHER)
                ) : isServiceLoading ? (
                  <div className="flex flex-wrap -m-1">
                    {Array.from({ length: 12 }).map((_, index) => (
                      <div className="flex p-1 w-1/3" key={`service_${index}`}>
                        <CheckBox
                          id={`service_abc`}
                          onChangeFunc={handleChange}
                          name="abc"
                          value="xyz"
                          checked={false}
                          parentClassName="mt-0.5 custom-loading"
                        />
                        <div className="flex leading-4">
                          <label
                            htmlFor={`service_abc`}
                            className={`md:ml-2 ml-1.5 text-sm leading-4 text-textSecondary font-medium xxl:me-2.5 me-1.5 custom-loading`}
                          >
                            Lorem ipsum dolor
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <NotFoundUI
                    iconClassName="!hidden"
                    title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                    desc={t(
                      'QuotingHub.QuotingDashboard.No_other_Services_found_desc'
                    )}
                    containerClassName="!h-auto !my-5"
                  />
                )}
              </div>
            </div>
          </>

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
              button1="Yes, I am sure"
              button2="Modify Selection"
              handleClose={handleModalClose}
            />
          )}
          {action.unusual && (
            <ConfirmModal
              title={t('QuotingHub.QuotingDashboard.Unusual_selection')}
              description={t(
                'QuotingHub.QuotingDashboard.Unusual_selection_desc'
              )}
              button1={t('Common.confirm_yes')}
              button2={t('Common.Modify_Selection')}
              handleClose={handleModalClose}
            />
          )}
        </div>
      </CommonModal>

      {isInbondMoreModalOpen && (
        <CommonModal
          title={t('QuotingHub.Common.In_Bond_Details')}
          handleClose={() => {
            resetInbondFormData();
          }}
          size={'max-w-[688px] overflow-unset'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnOnClick={() => {
            setIsInbondFormSubmitted(true);

            if (isInBondFormValid()) {
              setIsInbondMoreModalOpen(false);
            }
            handleQuoteFormData();
          }}
          secondaryBtnOnClick={() => {
            resetInbondFormData();
          }}
          primaryBtnDisabled={isInbondSaveDisable}
        >
          <div className="p-5 ">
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
                  !validServicesForm.inbondName
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label={t(
                  'QuotingHub.Common.Warehouse_Carrier_to_cancel_US_Bond'
                )}
                labelClassName="block mb-1.5"
                value={inbondName}
                onChangeFunc={(e) => {
                  setInbondName(e.target.value);
                  setServicesValidForm((old) => ({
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
                placeholder={t('QuotingHub.QuotingDashboard.Enter_address')}
                required={true}
                className={`form_control ${
                  !validServicesForm.inbondAddress
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label="Address"
                labelClassName="block mb-1.5"
                value={inbondAddress}
                onChangeFunc={(e) => {
                  setInbondAddress(e.target.value);
                  setServicesValidForm((old) => ({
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
                  className={`form_control ${
                    !validServicesForm.inbondContactValue
                      ? 'border border-red-500 border-solid'
                      : ''
                  }`}
                  label={getName(inbondContactMethod)}
                  labelClassName="block mb-1.5"
                  value={inbondContactValue}
                  errorText={
                    !validServicesForm.inbondContactValue
                      ? true
                      : !validServicesForm.isEmailValid &&
                        getName(inbondContactMethod) === 'Email'
                      ? true
                      : ''
                  }
                  onChangeFunc={(e) => {
                    setInbondContactValue(e.target.value);
                    setServicesValidForm((old) => ({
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
          title={t('QuotingHub.Common.Dangerous_Goods')}
          handleClose={() => {
            handleCloseDangerousModal();
          }}
          size={'max-w-[688px]  overflow-unset'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnOnClick={() => {
            setIsDangerousFormSubmitted(true);

            if (isDangerousGoodsFormValid()) {
              setIsDangerousMoreModalOpen(false);
            }
            handleQuoteFormData();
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
                onChangeFunc={(e) => {
                  setUnitedNationsNumber(e.target.value);
                  setServicesValidForm((old) => ({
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
                isAllowDecimal={true}
                maxLength={1}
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
                shouldFormatNumber={true}
                onChangeFunc={(e) => {
                  setGoodsClass(e.target.value);
                  setServicesValidForm((old) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                  isDangerousFormDataChanged();
                }}
              />
            </div>
            <div className="w-full">
              <InputText
                inputName={t('Common.Description')}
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
                  setServicesValidForm((old) => ({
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
                onChangeFunc={(e) => {
                  setEmergencyContactName(e.target.value);
                  setServicesValidForm((old) => ({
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
                  onKeyPress={() => {
                    isDangerousFormDataChanged();
                  }}
                />
              </div>
              <InputText
                inputType="number"
                maxLength={MAX_LENGTH.EXTENSION}
                inputName="emergencyContactExt"
                placeholder={t('QuotingHub.Common.Enter_Extension')}
                className="form_control"
                label={t('Twilio.Ext')}
                labelClassName="block mb-1.5"
                value={emergencyContactExt}
                isAllowZeroValue={true}
                allowZeroToEnter={true}
                onChangeFunc={(e) => {
                  const value = e.target.value;

                  if (
                    value === '' ||
                    (value.length <= 6 && /^\d+$/.test(value))
                  ) {
                    setEmergencyContactExt(value);
                  }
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
              maxLength={MAX_LENGTH.EAPNBR}
              required={true}
              labelClassName="block mb-0"
              value={emergencyEapnbr}
              onChangeFunc={(e) => {
                setEmergencyEapnbr(e.target.value);
                setServicesValidForm((old) => ({
                  ...old,
                  [e.target.name]: true,
                }));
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
            handleQuoteFormData();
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
                labelClassName="block mb-1.5"
                inputType="number"
                isAllowDecimal={true}
                maxLength={6}
                inputName="loadInsuranceValue"
                required={true}
                placeholder={t('QuotingHub.Common.Enter_commercial_value')}
                className={`form_control ${
                  !validServicesForm.isLoadInsuranceValid
                    ? 'border border-red-500 border-solid pr-8'
                    : ''
                }`}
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
                value={loadInsuranceValue ?? ''}
                shouldFormatNumber={true}
                onChangeFunc={(e) => {
                  const value = e.target.value;
                  setLoadInsuranceValue(value);

                  if (value === '' || value != '0') {
                    setServicesValidForm((old) => ({
                      ...old,
                      isLoadInsuranceValid: true,
                    }));
                  }
                  isLoadInsuranceFormDataChanged();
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
                  setServicesValidForm((old) => ({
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

      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={(serviceTypes?.OTHER || []).filter(
            (val: any) =>
              quoteFormData?.addressDetail?.classification ===
                QUOTE_CLASSIFICATION.FTL ||
              val?.slug === 'load_insurance' ||
              (quoteFormData?.addressDetail?.classification !==
                QUOTE_CLASSIFICATION.FTL &&
                val.loadLinkTerm !== null)
          )}
          title={t('Common.Other_Additional_Services')}
        />
      )}
    </>
  );
};

export default QuoteDetails;
