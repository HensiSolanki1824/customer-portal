/* eslint-disable @typescript-eslint/no-unused-vars */
import { Edit02, InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import parsePhoneNumberFromString, { CountryCode } from 'libphonenumber-js';
import { groupBy } from 'lodash';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import AccordionCmp from 'src/components/AccordionCmp';
import CheckBox from 'src/components/CheckBox';
import NotFoundUI from 'src/components/NotFoundUI';
import TooltipCmp from 'src/components/TooltipCmp';
import {
  CURRENCY,
  QUOTE_CLASSIFICATION,
  REGULAR_EXPRESSION_NEW,
} from 'src/constants/common';
import {
  setIsShipperServicesChangeConfirmed,
  setIsConsigneeServicesChangeConfirmed,
  setIsAdditionalServicesChangeConfirmed,
} from 'src/redux/orders.slice';
import { RootState } from 'src/redux/store';

import {
  dangerTypeList,
  inbondContactMethodList,
  inbondTypeList,
  initServiceValidForm,
  limitedAccessList,
  packagingGroupOptions,
} from './additionalServices.const';
import AccessTypeModal from './modals/AccessTypeModal';
import DangerousMoreModal from './modals/DangerousMoreModal';
import InBondMoreModal from './modals/InBondMoreModal';

interface IProps {
  setIsTailgate: any;
  currentLegData: any;
  setCurrentLegData: any;
  setValue: any;
  title: any;
  serviceList: any;
  showService: any;
  additionalServiceHeaderClass?: string;
  additionalServiceClass?: string;
  additionalServiceContentClass?: string;
  isAccordianOpen?: boolean;
  setIsLoadInsuranceToggleChecked?: any;
  setSelectedServiceType?: any;
  setIsShowAdditionalServiceInfoModal?: any;
  AdditionalServiceTitleClass?: string;
  onSelectedServiceNamesChange?: (names: string[]) => void;
  selectedQuote?: any;
  isDisabled?: boolean;
  labelClassName?: string;
}

const AdditionalServiceCmp = ({
  setIsTailgate,
  currentLegData,
  setCurrentLegData,
  setValue,
  title,
  serviceList,
  showService,
  additionalServiceHeaderClass,
  additionalServiceClass,
  additionalServiceContentClass,
  isAccordianOpen = false,
  setIsLoadInsuranceToggleChecked,
  setSelectedServiceType,
  setIsShowAdditionalServiceInfoModal,
  AdditionalServiceTitleClass,
  selectedQuote,
  onSelectedServiceNamesChange,
  labelClassName,
  isDisabled = false,
}: IProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [validServicesForm, setServicesValidForm] =
    useState(initServiceValidForm);
  const [isOpenAccordian, setIsOpenAccordian] = useState(isAccordianOpen);
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [serviceTypes, setServiceTypes] = useState<any>();

  const [isAccessTypeModalOpen, setIsAccessTypeModalOpen] =
    useState<boolean>(false);
  const [isLimitedMore, setIsLimitedMore] = useState<boolean>(false);
  const [limitedAccessTypeList, setLimitedAccessTypeList] =
    useState<any>(limitedAccessList);
  const [limitedAccessSearch, setLimitedAccessSearch] = useState<string>('');
  const [limitedAccessType, setLimitedAccessType] = useState<string>(
    limitedAccessTypeList?.[0]?.value || ''
  );
  const [limitedAccessOther, setLimitedAccessOther] = useState<string>('');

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
  const [emergencyContactExt, setEmergencyContactExt] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(true);
  const { currency } = useSelector((state: RootState) => state.basic);
  const [declaredValueUnit, setDeclaredValueUnit] = useState(currency);
  const [limitedAccess, setLimitedAccess] = useState(false);
  const [inbond, setInbond] = useState(false);
  const [dangerous, setDangerous] = useState(false);

  const [isSubmitForm, setIsSubmitForm] = useState(false);

  const declaredValueWithUnit = {
    declaredValueCAD: 0,
    declaredValueUSD: 0,
  };

  useEffect(() => {
    if (serviceList?.length) {
      let serviceByGroup: any = groupBy(serviceList, (val) => val.type);
      setServiceTypes(serviceByGroup);
    }
  }, [serviceList]);

  useEffect(() => {
    if (!allowHandleChecked) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked]);

  useEffect(() => {
    if (isLimitedMore && allowHandleChecked) {
      setIsAccessTypeModalOpen(true);
    }
  }, [isLimitedMore]);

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
    if (declaredValueUnit === CURRENCY.CAD) {
      if (declaredValueWithUnit.declaredValueCAD)
        setDeclaredValue(declaredValueWithUnit.declaredValueCAD);
    } else if (declaredValueUnit === CURRENCY.USD) {
      if (declaredValueWithUnit.declaredValueUSD)
        setDeclaredValue(declaredValueWithUnit.declaredValueUSD);
    }
  }, [declaredValueUnit]);

  useEffect(() => {
    if (serviceList?.length && selectedServices?.length) {
      const names = selectedServices
        .map((selectedId) => {
          const service = serviceList.find((s: any) => s.id === selectedId);

          return service ? service.name : null;
        })
        .filter((name): name is string => name !== null);

      if (onSelectedServiceNamesChange) {
        onSelectedServiceNamesChange(names);
      }
    } else {
      if (onSelectedServiceNamesChange) {
        onSelectedServiceNamesChange([]);
      }
    }
  }, [selectedServices, serviceList, onSelectedServiceNamesChange]);

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    if (showService.toLowerCase() === 'pickup') {
      dispatch(setIsShipperServicesChangeConfirmed(false));
    } else if (showService.toLowerCase() === 'delivery') {
      dispatch(setIsConsigneeServicesChangeConfirmed(false));
    } else {
      dispatch(setIsAdditionalServicesChangeConfirmed(false));
    }

    if (checked) {
      setSelectedServices((old: any) => [...old, value]);

      if (
        e.target.name === 'tailgate_pickup' ||
        e.target.name === 'tailgate_delivery'
      ) {
        setIsTailgate((old: any) => [...old, value]);
      }

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(true);
        setLimitedAccess(true);
      }

      if (e.target.name === 'in-bond') {
        setIsInbondMore(true);
        setInbond(true);
      }

      if (e.target.name === 'excess_valuation') {
        setIsDeclaredValueMore(true);
      }

      if (e.target.name === 'dangerous_goods') {
        setIsDangerousMore(true);
        setDangerous(true);
      }

      if (
        e.target.name === 'load_insurance' &&
        setIsLoadInsuranceToggleChecked
      ) {
        setIsLoadInsuranceToggleChecked(true);
      }
    } else {
      let arr = selectedServices.filter((item: any) => item !== value);
      setSelectedServices(arr);
      setIsTailgate((current: any) =>
        current.filter((item: any) => item !== value)
      );

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(false);
        setLimitedAccessType(limitedAccessTypeList[0].value || '');
        setLimitedAccess(false);
      }

      if (e.target.name === 'in-bond') {
        setIsInbondMore(false);
        setInbondType(inbondTypeList[0].value);
        setInbond(false);
      }

      if (e.target.name === 'dangerous_goods') {
        setIsDangerousMore(false);
        setDangerous(false);
      }

      if (e.target.name === 'excess_valuation') {
        setIsDeclaredValueMore(false);
      }

      if (
        e.target.name === 'load_insurance' &&
        setIsLoadInsuranceToggleChecked
      ) {
        setIsLoadInsuranceToggleChecked(false);
      }
    }

    setIsSubmitForm(true);
  };

  const textReplacements = [
    {
      original: 'After Hours / Weekend / Holiday Pickup',
      replacement: t('QuotingHub.Common.After_Hours_Pickup'),
    },
    {
      original: 'Pickup Appointment Required',
      replacement: t('QuotingHub.Common.Pickup_Appointment'),
    },
    {
      original: 'Delivery Appointment Required',
      replacement: t('QuotingHub.Common.Delivery_Appointment'),
    },
  ];

  const getReplacedText = (text: string) => {
    const replacementItem = textReplacements?.find(
      (item) => item?.original === text
    );

    return replacementItem ? replacementItem.replacement : text;
  };

  const EDITABLE_SERVICES_SLUGS = [
    'in-bond',
    'load_insurance',
    'dangerous_goods',
    'limited_access_delivery',
  ];

  const handleEditService = (service: any) => () => {
    if (service?.slug === 'in-bond') {
      setIsInbondMoreModalOpen(true);
    } else if (service?.slug === 'load_insurance') {
      // Handle load insurance edit - parent component may handle modal
      if (setIsLoadInsuranceToggleChecked) {
        setIsLoadInsuranceToggleChecked(true);
      }
    } else if (service?.slug === 'dangerous_goods') {
      setIsDangerousMoreModalOpen(true);
    } else if (service?.slug === 'limited_access_delivery') {
      setIsAccessTypeModalOpen(true);
    }
  };

  const getList = (data: any, disabled: boolean) => (
    <>
      {data.map((val: any) =>
        val?.type !== 'OTHER' ||
        selectedQuote?.quote?.classification === QUOTE_CLASSIFICATION.FTL ||
        val?.slug === 'load_insurance' ||
        (selectedQuote?.quote?.classification !== QUOTE_CLASSIFICATION.FTL &&
          val.loadLinkTerm !== null) ? (
          <div
            className=" p-4 relative w-1/4 before:content-[''] before:h-px before:w-[90vw] before:bg-utilityGray200 before:-top-px before:left-0 before:absolute"
            key={`service_${val.id}`}
          >
            <div
              className={`flex ${
                disabled ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <CheckBox
                id={`service_${val.id}`}
                onChangeFunc={handleChange}
                name={val.slug}
                value={val.id}
                checked={selectedServices.includes(Number(val.id))}
                parentClassName="mt-0.5"
                disabled={disabled}
              />
              <div className="flex leading-4 flex-1">
                <TooltipCmp
                  message={
                    textReplacements?.some(
                      (item) => item?.original === val?.name
                    )
                      ? val?.name
                      : ''
                  }
                >
                  <label
                    htmlFor={`service_${val.id}`}
                    className={`md:pl-2 pl-1.5 text-xs leading-4 text-textSecondary cursor-pointer font-medium xxl:mr-2 mr-1.5 capitalize ${labelClassName}`}
                  >
                    {getReplacedText(val.name)}
                  </label>
                </TooltipCmp>

                {selectedServices.includes(Number(val.id)) &&
                EDITABLE_SERVICES_SLUGS.includes(val.slug) ? (
                  <Edit02
                    className="ml-2 w-4 h-4 cursor-pointer flex-none hover:text-primary"
                    onClick={handleEditService(val)}
                  />
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          ''
        )
      )}
    </>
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

  const isAccessTypeFormValid = () => {
    let valid = true;
    const validFormData = {
      limitedAccessOther: true,
    };

    if (limitedAccessType === 'other') {
      if (limitedAccessOther === '' || limitedAccessOther === null) {
        validFormData.limitedAccessOther = false;
        valid = false;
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
        inbondContactValue: true,
        unitedNationsNumber: true,
        isEmailValid: true,
        isPhoneValid: true,
      }));

      setInbondContactMethod(value);
    }

    if (name === 'inbondName') {
      setInbondType(value);
    }

    if (name === 'limitedAccessType') {
      setLimitedAccessType(value);
    }

    if (name === 'dangerType') {
      setDangerType(value);
    }

    if (value === 'other') {
      setTimeout(() => {
        const limitedAccessOtherInput = document.querySelector(
          'input[name="limitedAccessOther"]'
        ) as HTMLInputElement;

        if (limitedAccessOtherInput) {
          limitedAccessOtherInput.focus();
        }
      }, 1);
    }
  };

  const prepareAdditionalServices = () => {
    const formDataCurrent: any = {
      serviceId: selectedServices,
      limitedAccess: limitedAccess,
      inbond: inbond,
      dangerousGoods: dangerous,
    };

    if (limitedAccess) {
      formDataCurrent.limitedAccessType = limitedAccessType;
      formDataCurrent.limitedAccessOther = limitedAccessOther;
    }

    if (inbond) {
      formDataCurrent.inbondType = inbondType;
      formDataCurrent.inbondName = inbondName;
      formDataCurrent.inbondAddress = inbondAddress;
      formDataCurrent.inbondContactMethod = inbondContactMethod;
      formDataCurrent.inbondContactValue = inbondContactValue;
    }

    if (dangerous) {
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

  const submitService = () => {
    const additionalServices = prepareAdditionalServices();

    setIsSubmitForm(false);
    setValue('additionalServices', additionalServices);
    setCurrentLegData((old: any) => ({ ...old, additionalServices }));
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

  const handleNumberChange = (
    country: CountryCode,
    phone: string,
    code: string,
    isValid: boolean
  ) => {
    if (phone) {
      setServicesValidForm((old) => ({
        ...old,
        isPhoneValid: isValid,
        inbondContactValue: isValid,
      }));
      defaultValues.phone_country_code = country;
      setInbondContactValue(`+${code}${phone}`);
    } else {
      if (inbondContactValue !== '') {
        setServicesValidForm((old) => ({
          ...old,
          isPhoneValid: false,
          inbondContactValue: false,
        }));
      }
      setInbondContactValue('');
    }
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

    setServicesValidForm({ ...validServicesForm, ...validFormData });
  };

  useEffect(() => {
    let filterTypes = limitedAccessList.filter((type: any) => {
      if (type.value === limitedAccessType) {
        return true;
      }

      return type.name
        .toLowerCase()
        .includes(limitedAccessSearch.toLowerCase());
    });
    setLimitedAccessTypeList(filterTypes);
  }, [limitedAccessSearch]);

  useEffect(() => {
    if (isSubmitForm) {
      submitService();
    }
  }, [isSubmitForm]);

  const resetState = () => {
    setIsTailgate([]);
    setLimitedAccess(false);
    setIsLimitedMore(false);
    setLimitedAccessType(limitedAccessTypeList?.[0]?.value || '');
    setLimitedAccessOther('');
    setInbond(false);
    setIsInbondMore(false);
    setInbondType(inbondTypeList[0].value);
    setInbondName('');
    setInbondAddress('');
    setInbondContactMethod(inbondContactMethodList[0].value);
    setInbondContactValue('');
    setIsDeclaredValueMore(false);
    setDeclaredValueUnit('');
    setDeclaredValue('');
    setDangerous(false);
    setIsDangerousMore(false);
    setDangerType(dangerTypeList[0].value);
    setPackagingGroup('');
    setUnitedNationsNumber('');
    setGoodsClass('');
    setEmergencyContactName('');
    setEmergencyContactNumber('');
    setEmergencyContactExt('');
    setDescription('');
    setSelectedServices([]);
  };

  useEffect(() => {
    if (currentLegData && currentLegData?.additionalServices) {
      const additionalServices = currentLegData?.additionalServices;

      setLimitedAccess(additionalServices.limitedAccess);
      setDangerous(additionalServices.dangerousGoods);
      setInbond(additionalServices.inbond);

      setSelectedServices(additionalServices.serviceId);
      setLimitedAccessType(
        additionalServices.limitedAccessType ||
          limitedAccessTypeList?.[0]?.value ||
          ''
      );
      setLimitedAccessOther(additionalServices.limitedAccessOther || '');

      setInbondType(additionalServices.inbondType || inbondTypeList[0].value);
      setInbondName(additionalServices.inbondName || '');
      setInbondAddress(additionalServices.inbondAddress || '');
      setInbondContactMethod(
        additionalServices.inbondContactMethod ||
          inbondContactMethodList[0].value
      );
      setInbondContactValue(additionalServices.inbondContactValue || '');

      setDangerType(
        additionalServices.dangerGoodsType || dangerTypeList[0].value
      );
      setGoodsClass(additionalServices.goodsClass || '');
      setDescription(additionalServices.description || '');
      setUnitedNationsNumber(additionalServices.unitedNationsNumber || '');
      setPackagingGroup(additionalServices.packagingGroup || '');
      setEmergencyContactName(additionalServices.emergencyContactName || '');
      setEmergencyContactNumber(
        additionalServices.emergencyContactNumber || ''
      );
      setEmergencyContactExt(additionalServices.emergencyContactExt || '');
      setEmergencyEapnbr(
        additionalServices.emergencyEapnbr || '1-888-CAN-UTEC'
      );

      setDeclaredValue(additionalServices.declaredValue || '');
      setDeclaredValueUnit(additionalServices.currency || '');

      if (additionalServices?.serviceId) {
        additionalServices?.serviceId?.forEach((service: any) => {
          const matchingService: any = serviceList.find(
            (s: any) =>
              s.id === service &&
              (s.slug === 'tailgate_pickup' || s.slug === 'tailgate_delivery')
          );

          if (matchingService) {
            setIsTailgate((old: any) => [...old, matchingService.slug]);
          }
        });
      }
    } else {
      resetState();
    }
  }, [currentLegData]);

  return (
    <>
      <div className="w-full">
        <div className="flex items-center gap-x-1.5 mb-1.5">
          <h6
            className={`form_label block mb-0 ${AdditionalServiceTitleClass}`}
          >
            {title}
          </h6>
          <div
            className={'cursor-pointer'}
            onClick={() => {
              setSelectedServiceType(showService.toUpperCase());
              setIsShowAdditionalServiceInfoModal(true);
            }}
          >
            <TooltipCmp message={title}>
              <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
            </TooltipCmp>
          </div>
        </div>
        <AccordionCmp
          title={''}
          isOpen={isOpenAccordian}
          handleClick={(e: any) => {
            if (e?.target && !e?.target?.closest('.TabButton')) {
              setIsOpenAccordian(!isOpenAccordian);
            }
          }}
          className={`shadow-sm !p-0 overflow-hidden !cursor-default !border-borderPrimary ${additionalServiceClass}`}
          contentClassName={`!p-0 ${additionalServiceContentClass}`}
          contentParentClass="!mt-0 !pt-0 !border-t-0"
          accordionHeaderWrap={`p-0 ${additionalServiceHeaderClass}`}
          AccordionIconClass={`hidden`}
          isClickable={false}
        >
          {serviceList?.length ? (
            <div className="flex flex-wrap">
              {showService === 'pickup' &&
              serviceTypes &&
              serviceTypes.PICKUP?.length > 0 ? (
                getList(serviceTypes.PICKUP, isDisabled)
              ) : showService === 'delivery' &&
                serviceTypes &&
                serviceTypes.DELIVERY?.length > 0 ? (
                getList(serviceTypes.DELIVERY, isDisabled)
              ) : showService === 'other' &&
                serviceTypes &&
                serviceTypes.OTHER?.length > 0 ? (
                getList(serviceTypes.OTHER, isDisabled)
              ) : (
                <NotFoundUI
                  title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                  desc={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                  containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto !w-full"
                />
              )}
            </div>
          ) : (
            <div className="flex justify-center mt-4"></div>
          )}
        </AccordionCmp>

        {isInbondMoreModalOpen && (
          <InBondMoreModal
            setServicesValidForm={setServicesValidForm}
            setIsInbondMore={setIsInbondMore}
            setIsInbondMoreModalOpen={setIsInbondMoreModalOpen}
            isInBondFormValid={isInBondFormValid}
            setIsSubmitForm={setIsSubmitForm}
            handleChangeRadio={handleChangeRadio}
            inbondType={inbondType}
            validServicesForm={validServicesForm}
            inbondName={inbondName}
            setInbondName={setInbondName}
            inbondAddress={inbondAddress}
            setInbondAddress={setInbondAddress}
            getName={getName}
            inbondContactMethod={inbondContactMethod}
            inbondContactValue={inbondContactValue}
            setInbondContactValue={setInbondContactValue}
            handleNumberChange={handleNumberChange}
          />
        )}
        {isDangerousMoreModalOpen && (
          <DangerousMoreModal
            setServicesValidForm={setServicesValidForm}
            setIsDangerousFormSubmitted={setIsDangerousFormSubmitted}
            setUnitedNationsNumber={setUnitedNationsNumber}
            setGoodsClass={setGoodsClass}
            setDescription={setDescription}
            setEmergencyContactName={setEmergencyContactName}
            setEmergencyContactNumber={setEmergencyContactNumber}
            setEmergencyContactExt={setEmergencyContactExt}
            setEmergencyEapnbr={setEmergencyEapnbr}
            setIsDangerousMore={setIsDangerousMore}
            setIsDangerousMoreModalOpen={setIsDangerousMoreModalOpen}
            handleChangeRadio={handleChangeRadio}
            dangerType={dangerType}
            validServicesForm={validServicesForm}
            isDangerousGoodsFormValid={isDangerousGoodsFormValid}
            setIsSubmitForm={setIsSubmitForm}
            unitedNationsNumber={unitedNationsNumber}
            setPackagingGroup={setPackagingGroup}
            packagingGroup={packagingGroup}
            goodsClass={goodsClass}
            description={description}
            emergencyContactName={emergencyContactName}
            handleDangerPhoneChange={handleDangerPhoneChange}
            isDangerousFormSubmitted={isDangerousFormSubmitted}
            emergencyContactNumber={emergencyContactNumber}
            emergencyContactExt={emergencyContactExt}
            emergencyEapnbr={emergencyEapnbr}
          />
        )}
        {isAccessTypeModalOpen && (
          <AccessTypeModal
            setLimitedAccessSearch={setLimitedAccessSearch}
            setServicesValidForm={setServicesValidForm}
            setIsAccessTypeModalOpen={setIsAccessTypeModalOpen}
            isAccessTypeFormValid={isAccessTypeFormValid}
            setIsSubmitForm={setIsSubmitForm}
            limitedAccessSearch={limitedAccessSearch}
            limitedAccessTypeList={limitedAccessTypeList}
            handleChangeRadio={handleChangeRadio}
            limitedAccessType={limitedAccessType}
            validServicesForm={validServicesForm}
            limitedAccessOther={limitedAccessOther}
            setLimitedAccessOther={setLimitedAccessOther}
          />
        )}
      </div>
    </>
  );
};

export default AdditionalServiceCmp;
