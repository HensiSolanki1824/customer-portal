import {
  Calendar,
  SwitchVertical01,
  InfoCircle,
  SearchLg,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addressTypes } from 'src/app/AddressBook/addressBook.const';
import AddressDetailsModal from 'src/app/AddressBook/Modals/AddressDetailsModal';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import CommonModal from 'src/components/CommonModal';
import DateSelect from 'src/components/DateSelect/DateSelect';
import DeleteModal from 'src/components/DeleteModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import StepBar from 'src/components/StepBar/StepBar';
import TooltipCmp from 'src/components/TooltipCmp';
import { CURRENCY, DATE_FORMAT } from 'src/constants/common';
import useAddressDetails from 'src/hooks/useAddressDetails';
import { RootState } from 'src/redux/store';
import { createAddress, updateAddress } from 'src/services/AddressBookServices';
import { deleteShippers } from 'src/services/ShipperService';
import {
  formatDate as formatDateValue,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import ConsigneeAddress from '../Common/ConsigneeAddress';
import ShipperAddress from '../Common/ShipperAddress';

import {
  initShipperAddress,
  initConsigneeAddress,
  initFormData,
  classOptions,
  urgencyOptions,
  initAction,
  initValidForm,
  limitedAccessList,
  STEPS,
} from './Address.const';
import {
  IFormData,
  IMapAddress,
  initEditButtonDisabled,
} from './Address.interface';

const initServiceValidForm = {
  limitedAccessOther: true,
};
// eslint-disable-next-line
const AddressDetailsForm = ({
  serviceTypes,
  serviceList,
  currentStep,
  setCurrentStep,
  quoteFormData,
  setQuoteFormData,
  isServiceLoading,
  isCrossBorderOrUSA,
  setIsCrossBorderOrUSA,
  hasReturnedToPreviousStep,
  setHasReturnedToPreviousStep,
}: any) => {
  const { appearance } = useSelector((state: RootState) => state.basic);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const initSelectFormData = {
    customerMasterId: quoteFormData?.customerMasterId ?? null,
    shipperId: quoteFormData?.shipperId ?? null,
    consigneeId: quoteFormData?.consigneeId ?? null,
    shipperAddress: quoteFormData?.shipperAddress?.fullAddress ?? null,
    consigneeAddress: quoteFormData?.consigneeAddress?.fullAddress ?? null,
    isDiffshipperAdditionalServiceIds: false,
    isDiffconsigneeAdditionalServiceIds: false,
  };
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { t } = useTranslation();

  const {
    isShipperLoading,
    shippers,
    consignees,
    shipperOptions,
    consigneeOptions,
    handleSearchShipper: setSearchShipper,
    handleSearchConsignee: setSearchConsignee,
    getShipper,
    googleMapStatus,
    isMapLoading,
    googleKey,
  } = useAddressDetails();

  const [formData, setFormData] = useState<IFormData>({
    ...(quoteFormData ?? {
      ...initFormData,
      pickupDate: moment()
        .tz(appearance?.timezone ?? browserTimezone)
        .format('YYYY-MM-DD HH:mm:ss'),
      linearFootage: null,
      totalWeight: null,
    }),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectFormData, setSelectFormData] = useState<any>(initSelectFormData);
  const [selectQuoteFormData, setSelectQuoteFormData] = useState<any>({
    classification: quoteFormData?.classification ?? 'ltl',
    urgency: quoteFormData?.urgency ?? urgencyOptions[0].value,
    emailContentId: quoteFormData?.emailContentId ?? null,
  });
  const [shipperAddress, setShipperAddress] = useState('');
  const [consigneeAddress, setConsigneeAddress] = useState('');
  const [action, setAction] = useState(initAction);
  const [isConsigneeBtnDisable, setIsConsigneeBtnDisable] = useState(false);
  const [isShipperBtnDisable, setIsShipperBtnDisable] = useState(false);
  const [isSwapAddress, setIsSwapAddress] = useState(true);
  const [pickup1pmError, setPickup1pmError] = useState(false);
  const [tomorrowDayName, setTomorrowDayName] = useState('');
  const [isValidAddress, setIsValidAddress] = useState({
    shipperAddress: true,
    consigneeAddress: true,
  });
  const [addressData, setAddressData] = useState<IMapAddress>();
  const [validForm, setValidForm] = useState(initValidForm);
  const [isShipperActivityLoading, setIsShipperActivityLoading] =
    useState(false);
  const [isConsigneeActivityLoading, setIsConsigneeActivityLoading] =
    useState(false);

  const [isTailgate, setIsTailgate] = useState<any>(
    quoteFormData?.services?.isTailgate ?? []
  );

  const [selectedServices, setSelectedServices] = useState<number[]>(
    quoteFormData?.services?.services ?? []
  );
  const [isLimitedMore, setIsLimitedMore] = useState<boolean>(
    quoteFormData?.services?.limitedAccess ?? false
  );

  const [limitedAccessTypeList, setLimitedAccessTypeList] =
    useState<any>(limitedAccessList);

  const [limitedAccessSearch, setLimitedAccessSearch] = useState<string>('');
  const [limitedAccessType, setLimitedAccessType] = useState<string>(
    quoteFormData?.services?.limitedAccessType ?? ''
  );
  const [limitedAccessOther, setLimitedAccessOther] = useState<string>(
    quoteFormData?.services?.limitedAccessOther ?? ''
  );
  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(false);

  const [isAccessTypeModalOpen, setIsAccessTypeModalOpen] =
    useState<boolean>(false);
  const [validServicesForm, setServicesValidForm] =
    useState(initServiceValidForm);
  const [isSaveChangesDisabled, setIsSaveChangesDisabled] =
    useState<boolean>(true);
  const [isEditButtonDisabled, setIsEditButtonDisabled] = useState(
    initEditButtonDisabled
  );

  const arraysAreDifferent = (arr1: any[], arr2: any[]) => {
    if (arr1?.length !== arr2?.length) return true;

    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();

    return !sorted1.every((item, index) => item === sorted2[index]);
  };

  useEffect(() => {
    if (formData) {
      const shipperData = shippers.find(
        (shipper: any) => shipper.id === formData?.shipperId
      );

      if (shipperData) {
        const filteredPickupServices = selectedServices.filter((id) =>
          serviceTypes?.PICKUP?.some((service: any) => service.id === id)
        );
        setSelectFormData((old: any) => ({
          ...old,
          isDiffshipperAdditionalServiceIds: arraysAreDifferent(
            shipperData.additionalServiceIds,
            filteredPickupServices
          ),
        }));
      } else {
        setSelectFormData((old: any) => ({
          ...old,
          isDiffshipperAdditionalServiceIds: false,
        }));
      }

      const consigneeData = consignees.find(
        (consignee: any) => consignee.id === formData?.consigneeId
      );

      if (consigneeData) {
        const filteredDeliveryServices = selectedServices.filter((id) =>
          serviceTypes?.DELIVERY?.some((service: any) => service.id === id)
        );
        setSelectFormData((old: any) => ({
          ...old,
          isDiffconsigneeAdditionalServiceIds: arraysAreDifferent(
            consigneeData.additionalServiceIds,
            filteredDeliveryServices
          ),
        }));
      } else {
        setSelectFormData((old: any) => ({
          ...old,
          isDiffconsigneeAdditionalServiceIds: false,
        }));
      }
    }
  }, [selectedServices, shippers, formData]);

  const checkPickupDate = (value: any) => {
    const pickupDate = moment(value).toDate();
    const currentDateTime = moment().toDate();
    pickupDate.setHours(
      currentDateTime.getHours(),
      currentDateTime.getMinutes(),
      currentDateTime.getSeconds(),
      currentDateTime.getMilliseconds()
    );

    const today = moment().startOf('day').toDate();
    const onePM = moment()
      .startOf('day')
      .hour(13)
      .minute(0)
      .second(0)
      .millisecond(0)
      .toDate();

    const isSameDay = pickupDate.toDateString() === today.toDateString();
    const isAfterOnePM = pickupDate.getTime() > onePM.getTime();

    if (isSameDay && isAfterOnePM) {
      setPickup1pmError(true);
      const tomorrow = moment().add(1, 'days');
      const dayName = tomorrow.format('dddd');
      setTomorrowDayName(dayName);
    } else {
      setPickup1pmError(false);
    }
  };

  useEffect(() => {
    if (!allowHandleChecked && !isLoading) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked, isLoading]);

  useEffect(() => {
    if (isLimitedMore && allowHandleChecked) {
      setIsAccessTypeModalOpen(true);
      setIsSaveChangesDisabled(true);
      setLimitedAccessType('');
      setLimitedAccessOther('');
    }
  }, [isLimitedMore]);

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
    if (shipperAddress || consigneeAddress) {
      setIsSwapAddress(false);
    } else {
      setIsSwapAddress(true);
    }
  }, [shipperAddress, consigneeAddress]);

  useEffect(() => {
    if (
      !formData?.shipperAddress?.country ||
      !formData?.consigneeAddress?.country
    ) {
      setIsCrossBorderOrUSA(false);

      return;
    }

    // Both addresses have countries, check if cross-border or USA
    const isBothCanada =
      formData.shipperAddress.country === 'Canada' &&
      formData.consigneeAddress.country === 'Canada';

    setIsCrossBorderOrUSA(!isBothCanada);
  }, [formData?.shipperAddress?.country, formData?.consigneeAddress?.country]);

  const handleServiceUpdate = (
    serviceType: 'PICKUP' | 'DELIVERY',
    newServices: number[],
    currentServices: number[]
  ) => {
    const serviceTypeIds =
      serviceTypes?.[serviceType]?.map((s: any) => s.id) || [];

    const filteredServices = currentServices.filter(
      (serviceId) => !serviceTypeIds.includes(serviceId)
    );

    if (newServices && newServices.length > 0) {
      // console.log('[...filteredServices, ...newServices]', [
      //   ...filteredServices,
      //   ...newServices,
      // ]);

      return [...filteredServices, ...newServices];
    }

    return filteredServices;
  };

  const handleSelectChange = (name: any) => (event: any) => {
    const newData: any = {};

    newData[name] = event ? event.value : null;

    if (name === 'isInsureLoad') {
      newData[name] = event?.checked;
    } else {
      newData[name] = event ? event.value : null;
    }

    if (name === 'shipperId') {
      if (event && event.value) {
        const shipper = shippers.find(
          (shipperData: any) => shipperData.id === event.value
        );

        newData.shipperCompanyName = shipper.companyName;
        newData.shipperAddress = {
          fullAddress: shipper.fullAddress,
          address1: shipper.address1,
          postal: shipper.postal,
          city: shipper.city,
          state: shipper.state,
          country: shipper.country,
          longitude: shipper.longitude,
          latitude: shipper.latitude,
          stateCode: shipper.stateCode,
          countryCode: shipper.countryCode,
          streetNumber: shipper.streetNumber,
        };

        setSelectedServices((currentServices) =>
          handleServiceUpdate(
            'PICKUP',
            (shipper?.pickupAdditionalService?.length > 0 &&
              shipper?.pickupAdditionalService?.map((id: any) => Number(id))) ||
              [],
            currentServices
          )
        );

        setIsShipperBtnDisable(false);
        setShipperAddress(shipper.fullAddress);

        if (consigneeAddress !== null && consigneeAddress !== '') {
          setIsSwapAddress(false);
        }
        setSelectFormData((old: any) => ({
          ...old,
          shipperAddress: newData.shipperAddress,
        }));
      } else {
        newData.shipperCompanyName = '';
        newData.shipperAddress = initShipperAddress;
        setShipperAddress('');
        setIsSwapAddress(true);
        setSelectedServices((currentServices) =>
          handleServiceUpdate('PICKUP', [], currentServices)
        );
        setSelectFormData((old: any) => ({
          ...old,
          shipperAddress: '',
        }));
      }
    } else if (name === 'consigneeId') {
      if (event && event.value) {
        const consignee = consignees.find(
          (consigneeData: any) => consigneeData.id === event.value
        );
        newData.consigneeCompanyName = consignee.companyName;
        newData.consigneeAddress = {
          fullAddress: consignee.fullAddress,
          address1: consignee.address1,
          postal: consignee.postal,
          city: consignee.city,
          state: consignee.state,
          country: consignee.country,
          longitude: consignee.longitude,
          latitude: consignee.latitude,
          stateCode: consignee.stateCode,
          countryCode: consignee.countryCode,
          streetNumber: consignee.streetNumber,
        };

        setSelectedServices((currentServices) =>
          handleServiceUpdate(
            'DELIVERY',
            (consignee.deliveryAdditionalService &&
              consignee.deliveryAdditionalService?.map((id: any) =>
                Number(id)
              )) ||
              [],
            currentServices
          )
        );

        setIsConsigneeBtnDisable(false);
        setConsigneeAddress(consignee.fullAddress);
        setLimitedAccessType(consignee.limitedAccessType);

        if (shipperAddress !== null && shipperAddress !== '') {
          setIsSwapAddress(false);
        }
        setSelectFormData((old: any) => ({
          ...old,
          consigneeAddress: newData.consigneeAddress,
        }));
      } else {
        newData.consigneeCompanyName = '';
        newData.consigneeAddress = initConsigneeAddress;
        setConsigneeAddress('');
        setIsSwapAddress(true);
        setLimitedAccessType(
          limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
        );
        setSelectedServices((currentServices) =>
          handleServiceUpdate('DELIVERY', [], currentServices)
        );
        setSelectFormData((old: any) => ({
          ...old,
          consigneeAddress: '',
        }));
      }
    }
    setFormData((old) => ({ ...old, ...newData }));
    setSelectFormData((old: any) => ({
      ...old,
      [name]: event,
    }));

    if (event?.value) {
      setValidForm({ ...validForm, [name]: true });

      if (name === 'consigneeId') {
        setValidForm({
          ...validForm,
          consigneeAddress: true,
          consigneeCompanyName: true,
        });
      }

      if (name === 'shipperId') {
        setValidForm({
          ...validForm,
          shipperAddress: true,
          shipperCompanyName: true,
        });
      }
    }
  };

  const handleScroll = (callback: any) => {
    if (sectionRef.current) {
      const element = sectionRef.current;
      const rect = element.getBoundingClientRect();

      // Only scroll if the element is not fully visible
      if (rect.bottom - window.innerHeight > 90) {
        // element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        callback(true);
      } else {
        callback(false);
      }
    }
  };

  const handleSelectQuoteClassChange = (name: any) => (event: any) => {
    setSelectQuoteFormData((old: any) => ({ ...old, [name]: event.value }));
    setFormData((old: any) => ({
      ...old,
      [name]: event?.value,
    }));
  };

  const handleAutocompleteChange = (name: string) => (value: any) => {
    if (value.type === 'blur') {
      return;
    }

    if (name === 'shipperAddress') {
      if (
        value?.city === '' ||
        value?.postal === '' ||
        value.postal?.length < 4
      ) {
        setShipperAddress(value?.fullAddress);
        setIsValidAddress((old) => ({ ...old, [name]: false }));
        setFormData((old) => ({ ...old, [name]: value }));
        setIsSwapAddress(true);

        return;
      }
      setIsSwapAddress(false);
      setIsValidAddress((old) => ({ ...old, [name]: true }));
      setValidForm({ ...validForm, shipperAddress: true });
      setIsShipperBtnDisable(false);
    } else if (name === 'consigneeAddress') {
      if (
        value?.city === '' ||
        value?.postal === '' ||
        value.postal?.length < 4
      ) {
        setConsigneeAddress(value?.fullAddress);
        setIsValidAddress((old) => ({ ...old, [name]: false }));
        setFormData((old) => ({ ...old, [name]: value }));
        setIsSwapAddress(true);

        return;
      }
      setIsSwapAddress(false);
      setIsConsigneeBtnDisable(false);
      setIsValidAddress((old) => ({ ...old, [name]: true }));
      setValidForm({ ...validForm, consigneeAddress: true });
    }

    setFormData((old) => {
      const newObj = { ...old, [name]: value };

      if (name === 'shipperAddress') {
        if (!old?.shipperId) {
          newObj.shipperCompanyName =
            value.companyName ?? old.shipperCompanyName;
        }
      } else {
        if (!old?.consigneeId) {
          newObj.consigneeCompanyName =
            value.companyName ?? old.consigneeCompanyName;
        }
      }

      return newObj;
    });
  };

  const handleInputChange = (event: any) => {
    const { name, value } = event.target;
    if (value !== null) setIsSwapAddress(false);

    if (
      name === 'shipperCompanyName' &&
      formData.shipperCompanyName.trim() !== value?.trim()
    ) {
      setIsShipperBtnDisable(false);
    }

    if (
      name === 'consigneeCompanyName' &&
      formData.consigneeCompanyName?.trim() !== value?.trim()
    ) {
      setIsConsigneeBtnDisable(false);
    }
    setFormData((old: any) => ({ ...old, [name]: value }));

    if (value !== '' && value !== null) {
      setValidForm((old: any) => ({
        ...old,
        [name]: true,
      }));
    }
  };

  const handleActionType =
    (actionKey: any, mode: any = null) =>
    () => {
      if (mode === 'addressUpdate' && actionKey === 'shipper') {
        setAddressData(formData.shipperAddress);
      }

      if (mode === 'addressUpdate' && actionKey === 'consignee') {
        setAddressData(formData.consigneeAddress);
      }
      setAction((old) => ({ ...old, [actionKey]: true, mode }));
    };

  const isFormValid = () => {
    let valid = true;
    const validFormData = {
      customerMasterId: true,
      shipperAddress: true,
      shipperCompanyName: true,
      consigneeCompanyName: true,
      pickupDate: {
        valid: true,
        nextDay: true,
      },
      consigneeAddress: true,
    };

    if (formData.shipperAddress.fullAddress === undefined) {
      validFormData.shipperAddress = false;
      valid = false;
    }

    if (
      formData.shipperAddress.fullAddress === '' ||
      formData.shipperAddress.fullAddress === null
    ) {
      validFormData.shipperAddress = false;
      valid = false;
    }

    if (formData.pickupDate === '' || formData.pickupDate === null) {
      validFormData.pickupDate.valid = false;
      valid = false;
    }

    if (formData.consigneeAddress.fullAddress === undefined) {
      validFormData.consigneeAddress = false;
      valid = false;
    }

    if (
      formData.consigneeAddress.fullAddress === '' ||
      formData.consigneeAddress.fullAddress === null
    ) {
      validFormData.consigneeAddress = false;
      valid = false;
    }

    setValidForm({ ...validForm, ...validFormData });

    return valid;
  };

  const validation = () => {
    let valid = true;
    const validFormData = {
      limitedAccessOther: true,
    };

    if (isLimitedMore && limitedAccessType === 'other') {
      if (limitedAccessOther === '' || limitedAccessOther === null) {
        validFormData.limitedAccessOther = false;
        valid = false;
      }
    }

    setServicesValidForm(validFormData);

    return valid;
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();

    if (!isFormValid() || !validation()) {
      return true;
    }

    const formDataCurrent: any = {
      services: selectedServices,
      serviceId: selectedServices.join(','),
      limitedAccess: isLimitedMore,
    };
    formDataCurrent.isLimitedMore = isLimitedMore;

    if (isLimitedMore) {
      formDataCurrent.limitedAccessType = limitedAccessType;
      formDataCurrent.limitedAccessOther = limitedAccessOther;
    }

    if (isTailgate) {
      formDataCurrent.isTailgate = isTailgate;
    }

    if (window.MODE !== 'production' && selectQuoteFormData?.emailContentId) {
      formData.emailContentId = selectQuoteFormData?.emailContentId;
    }

    if (window.MODE !== 'production' && selectQuoteFormData?.urgency) {
      formData.urgency = selectQuoteFormData?.urgency;
    }
    setQuoteFormData((old: any) => ({
      ...old,
      ...formData,
      insuranceCurrencyType:
        isCrossBorderOrUSA && !hasReturnedToPreviousStep
          ? CURRENCY.USD
          : formData.insuranceCurrencyType,
      services: {
        ...old.services,
        ...formDataCurrent,
      },
    }));
    setCurrentStep(currentStep + 1);
    setHasReturnedToPreviousStep(false);
  };

  const saveShipperDetails = (type: string) => () => {
    let idToSave: any;
    let address: any;
    let companyName: any;
    let typeId: any;
    let serviceIds: any;
    let limitedAccess: any;

    if (type === 'shipper') {
      typeId = 1;
      idToSave = formData.shipperId;
      companyName = formData.shipperCompanyName;
      address = formData.shipperAddress;

      serviceIds = selectedServices.filter((serviceId) => {
        const service = serviceTypes?.PICKUP?.find(
          (s: any) => s.id === serviceId
        );

        return (
          service &&
          (service.name.toLowerCase().includes('pickup') ||
            service.name.toLowerCase().includes('origin'))
        );
      });

      serviceIds = Array.from(new Set(serviceIds));
    } else if (type === 'consignee') {
      typeId = 2;
      idToSave = formData.consigneeId;
      companyName = formData.consigneeCompanyName;
      address = formData.consigneeAddress;
      limitedAccess = isLimitedMore ? limitedAccessType : null;

      serviceIds = selectedServices.filter((serviceId) => {
        const service = serviceTypes?.DELIVERY?.find(
          (s: any) => s.id === serviceId
        );

        return (
          service &&
          (service.name.toLowerCase().includes('delivery') ||
            service.name.toLowerCase().includes('destination'))
        );
      });

      serviceIds = Array.from(new Set(serviceIds));
    }
    const data: any = {
      ...address,
      name: companyName,
      contactName: companyName,
      contactNumber: address?.phoneNumber || '',
      type: typeId,
      additionalServiceIds: serviceIds?.length ? serviceIds : null,
      limitedAccessType: limitedAccess,
      addressType: addressTypes
        .find((item: any) => item?.typeNumber === typeId)
        ?.type?.toUpperCase(),
      latitude: address?.latitude?.toString(),
      longitude: address?.longitude?.toString(),
    };

    if (
      companyName === '' ||
      address.fullAddress === '' ||
      typeof address !== 'object'
    ) {
      if (companyName === '') {
        if (type === 'shipper') {
          setValidForm((old) => ({ ...old, shipperCompanyName: false }));
        } else if (type === 'consignee') {
          setValidForm((old) => ({ ...old, consigneeCompanyName: false }));
        }
      }

      if (address.fullAddress === '' || typeof address !== 'object') {
        if (type === 'shipper') {
          setValidForm((old) => ({ ...old, shipperAddress: false }));
        } else if (type === 'consignee') {
          setValidForm((old) => ({ ...old, consigneeAddress: false }));
        }
      }

      return false;
    }

    if (type === 'shipper') {
      setIsShipperBtnDisable(true);
    } else {
      setIsConsigneeBtnDisable(true);
    }

    if (type === 'shipper') {
      setIsShipperActivityLoading(true);
    } else {
      setIsConsigneeActivityLoading(true);
    }

    if (idToSave) {
      updateAddress({ id: idToSave, ...data })
        .then((result: any) => {
          // console.log('🚀 ~ saveShipperDetails ~ result:', result);

          if (result) {
            // const list = filterShipperOrConsigneeSelectBoxOptions(
            //   result?.data,
            //   result?.data?.type,
            //   dispatch
            // );
            // dispatch(setShipperOptions(list));

            getShipper(idToSave, typeId, setSelectFormData, type);

            if (type === 'shipper') {
              setIsEditButtonDisabled((old: any) => ({
                ...old,
                shipper: true,
              }));
              setIsShipperBtnDisable(false);
            } else {
              setIsEditButtonDisabled((old: any) => ({
                ...old,
                consignee: true,
              }));
              setIsConsigneeBtnDisable(false);
            }
          }
        })
        .catch((error: any) => {
          console.log('error', error);

          if (error?.response?.data?.code === 'E_MISSING_OR_INVALID_PARAMS') {
            WalToast.error(
              t('QuotingHub.QuotingDashboard.The_address_provided_is_invalid')
            );
          }
        })
        .finally(() => {
          if (type === 'shipper') {
            setIsShipperActivityLoading(false);
          } else {
            setIsConsigneeActivityLoading(false);
          }
        });
    } else {
      createAddress(data)
        .then((result: any) => {
          // console.log('🚀 ~ saveShipperDetails ~ result:', result);

          if (result) {
            getShipper(idToSave, typeId, setSelectFormData, type);

            // const list = filterShipperOrConsigneeSelectBoxOptions(
            //   result?.data,
            //   result?.data?.type,
            //   dispatch
            // );
            // dispatch(setShipperOptions(list));

            if (result?.data?.id) {
              setFormData((old: any) => ({
                ...old,
                [`${type}Id`]: result.data.id,
              }));
            }

            if (type === 'shipper') {
              setIsEditButtonDisabled((old: any) => ({
                ...old,
                shipper: true,
              }));
              setIsShipperBtnDisable(true);
            } else {
              setIsEditButtonDisabled((old: any) => ({
                ...old,
                consignee: true,
              }));
              setIsConsigneeBtnDisable(true);
            }
          }
        })
        .catch((error: any) => {
          console.log('error', error);

          if (error?.response?.data?.code === 'E_MISSING_OR_INVALID_PARAMS') {
            WalToast.error(
              t('QuotingHub.QuotingDashboard.The_address_provided_is_invalid')
            );
          } else if (error?.response?.data?.message) {
            WalToast.error(error?.response?.data?.message);
          }
        })
        .finally(() => {
          if (type === 'shipper') {
            setIsShipperActivityLoading(false);
          } else {
            setIsConsigneeActivityLoading(false);
          }
        });
    }
  };

  useEffect(() => {
    if (formData?.shipperAddress?.fullAddress) {
      setShipperAddress(formData.shipperAddress.fullAddress);
    }

    if (formData?.consigneeAddress?.fullAddress) {
      setConsigneeAddress(formData.consigneeAddress.fullAddress);
    }
  }, [formData]);

  useEffect(() => {
    setIsLoading(false);
    checkPickupDate(
      quoteFormData?.pickupDate ??
        moment()
          .tz(appearance.timezone ?? browserTimezone)
          .format('YYYY-MM-DD HH:mm:ss')
    );

    setFormData((old) => ({
      ...old,
      pickupDate:
        old.pickupDate ??
        quoteFormData?.pickupDate ??
        moment()
          .tz(appearance.timezone ?? browserTimezone)
          .format('YYYY-MM-DD HH:mm:ss'),
    }));
  }, [isShipperLoading]);

  const handleDrawerClose = useCallback(() => {
    setAction(initAction);
  }, []);

  const handleAddressSelection = (value: any) => {
    if (action.shipper) {
      setShipperAddress(value.fullAddress);
      setFormData((old) => ({
        ...old,
        shipperAddress: value,
        shipperCompanyName: value?.companyName ?? '',
      }));
      setIsValidAddress((old) => ({ ...old, shipperAddress: true }));
      setValidForm((old) => ({ ...old, shipperAddress: true }));
    } else if (action.consignee) {
      setConsigneeAddress(value.fullAddress);
      setFormData((old) => ({
        ...old,
        consigneeAddress: value,
        consigneeCompanyName: value?.companyName ?? '',
      }));
      setIsValidAddress((old) => ({ ...old, consigneeAddress: true }));
      setValidForm((old) => ({ ...old, consigneeAddress: true }));
    }
  };

  const handleModalClose = useCallback(
    (closeStatus: boolean) => () => {
      setAction(initAction);

      if (closeStatus) {
        const idToDelete = action.shipper
          ? formData.shipperId
          : formData.consigneeId;

        if (idToDelete) {
          if (action.shipper) {
            setIsShipperActivityLoading(true);
          } else {
            setIsConsigneeActivityLoading(true);
          }

          deleteShippers(idToDelete)
            .then((result: any) => {
              if (result) {
                const newData: any = {};
                let name = '';

                if (action.shipper) {
                  newData.shipperId = null;
                  newData.shipperCompanyName = '';
                  newData.shipperAddress = initShipperAddress;
                  setShipperAddress('');
                  name = 'shipperId';
                  setIsShipperBtnDisable(false);
                  setIsConsigneeBtnDisable(false);
                } else if (action.consignee) {
                  newData.consigneeId = null;
                  newData.consigneeCompanyName = '';
                  newData.consigneeAddress = initConsigneeAddress;
                  setConsigneeAddress('');
                  name = 'consigneeId';
                  setIsShipperBtnDisable(false);
                  setIsConsigneeBtnDisable(false);
                }
                setFormData((old) => ({ ...old, ...newData }));
                setSelectFormData((old: any) => ({
                  ...old,
                  [name]: null,
                  shipperAddress: null,
                  consigneeAddress: null,
                  isDiffshipperAdditionalServiceIds: false,
                  isDiffconsigneeAdditionalServiceIds: false,
                }));
                getShipper();
              }
            })
            .catch(console.error)
            .finally(() => {
              if (action.shipper) {
                setIsShipperActivityLoading(false);
              } else {
                setIsConsigneeActivityLoading(false);
              }
            });
        }
      }
    },
    [action]
  );

  const handleDateChange = (event: any) => {
    const { name, value } = event;
    setFormData((old: any) => ({ ...old, [name]: value }));
    localStorage.removeItem('isPickupDateChanged');
    checkPickupDate(value);
  };

  const swapAddress = () => {
    setConsigneeAddress(shipperAddress);
    setShipperAddress(consigneeAddress);
    setFormData((old) => ({
      ...old,
      consigneeAddress: formData.shipperAddress,
      shipperAddress: formData.consigneeAddress,
      shipperCompanyName: formData.consigneeCompanyName,
      consigneeCompanyName: formData.shipperCompanyName,
      shipperId: null,
      consigneeId: null,
    }));
    setSelectFormData((old: any) => ({
      ...old,
      shipperId: null,
      consigneeId: null,
      shipperAddress: null,
      consigneeAddress: null,
      isDiffshipperAdditionalServiceIds: false,
      isDiffconsigneeAdditionalServiceIds: false,
    }));

    setSelectedServices([]);
    setIsTailgate([]);
    setIsLimitedMore(false);
    setLimitedAccessType(
      limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
    );
    setLimitedAccessOther('');
  };

  const selectNextDay = (val: boolean) => {
    if (val) {
      if (tomorrowDayName === 'Saturday') {
        const tomorrow = moment().add(3, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      } else if (tomorrowDayName === 'Sunday') {
        const tomorrow = moment().add(2, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      } else {
        const tomorrow = moment().add(1, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      }

      localStorage.removeItem('isPickupDateChanged');
    }
    setPickup1pmError(false);
  };

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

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
      }
    } else {
      let arr = selectedServices.filter((item: any) => item !== value);
      setSelectedServices(arr);
      setIsTailgate((current: any) =>
        current.filter((item: any) => item !== value)
      );

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(false);
        setLimitedAccessOther('');
        setLimitedAccessType(
          limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
        );
      }
    }
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap [&>div]:px-1 -mx-1 px-2.5">
      {data.map((val: any) => (
        <div
          className="py-4 relative w-1/4 before:content-[''] before:h-px before:w-[90vw] before:bg-utilityGray200 before:-top-px before:-left-[5vw] before:absolute"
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
              disabled={val.isOnlyForFTL}
            />
            <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5">
              {val.slug === 'pickup_appointment_required' ||
              val.slug === 'delivery_appointment_required' ||
              val.slug === 'after_hours_pickup' ? (
                <TooltipCmp message={val.name}>
                  <label
                    htmlFor={`service_${val.id}`}
                    className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                      val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                    }`}
                  >
                    {val.slug === 'pickup_appointment_required'
                      ? val.name
                      : val.slug === 'delivery_appointment_required'
                      ? val.name
                      : val.name}
                  </label>
                </TooltipCmp>
              ) : (
                <label
                  htmlFor={`service_${val.id}`}
                  className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                    val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                  }`}
                >
                  {val.slug === 'after_hours_pickup'
                    ? t('QuotingHub.Common.After_Hours_Pickup')
                    : val.name}
                </label>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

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

    if (name === 'limitedAccessType') {
      setLimitedAccessType(value);

      if (value === 'other') {
        setIsSaveChangesDisabled(limitedAccessOther.trim() === '');
      } else {
        setIsSaveChangesDisabled(false);
      }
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

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center flex-wrap gap-x-2">
          <div className="flex-1">
            <h6 className="text-grayLight900 text-lg font-semibold">
              {t('QuotingHub.QuotingDashboard.Add_Shipper_Consignee')}
            </h6>
            <p className="text-grayLight600 text-xs font-medium">
              {t(
                'QuotingHub.QuotingDashboard.Track_and_Review_Every_Detail_of_Your_Quote'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonCmp
              onClick={() => navigate(-1)}
              className="btn_secondary_black min-w-[75px]"
            >
              {t('Common.Back')}
            </ButtonCmp>

            <ButtonCmp
              type="submit"
              className="btn-outline-primary min-w-[75px]"
              onClick={handleSubmit}
              disabled={isLoading || isMapLoading || isShipperLoading}
            >
              {t('Common.Next')}
            </ButtonCmp>
          </div>
        </div>

        <StepBar
          key={selectQuoteFormData?.classification}
          steps={STEPS}
          activeStep={currentStep}
          stepsParentClass={selectQuoteFormData?.classification}
          variant="progressOnly"
        ></StepBar>
      </div>
      <div className="rounded-xl border border-utilityGray200 bg-gray25 p-5">
        <div className="flex flex-wrap gap-y-3 -mx-1.5">
          {selectQuoteFormData?.classification && (
            <SelectBox
              parentClassName="single-select-x-scroll w-1/3 px-1.5"
              name="classification"
              required
              label={t('Common.Service_Type')}
              className={`form_control`}
              labelClassName="form_label mb-1.5 block"
              options={classOptions}
              value={
                formData?.classification
                  ? classOptions.filter(
                      (val: any) => formData?.classification === val.value
                    )
                  : 'ltl'
              }
              onChangeFunc={handleSelectQuoteClassChange('classification')}
            />
          )}

          <SelectBox
            parentClassName="w-1/3 px-1.5"
            name="urgency"
            label={t('Common.Urgency')}
            className={`form_control`}
            labelClassName="form_label mb-1.5 block"
            options={urgencyOptions}
            value={
              formData?.urgency
                ? urgencyOptions.filter(
                    (val: any) => formData?.urgency === val.value
                  )
                : ''
            }
            onChangeFunc={handleSelectQuoteClassChange('urgency')}
            required={true}
          />

          <div className="w-1/4 min-w-[264px] px-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-1 mb-1.5 relative">
              <div className="flex">
                <label className="form_label mb-0">
                  {t('Common.Pickup_Date')}
                </label>
                <span className="text-red-600 ms-[2px] leading-4 text-xs">
                  *
                </span>
              </div>
              <p
                className={`form_label mb-0 w-max mdm:absolute left-[82px] flex items-center`}
              >
                {pickup1pmError && (
                  <>
                    <span className="text-xs text-primary font-normal flex items-center">
                      {tomorrowDayName === 'Saturday'
                        ? t('QuotingHub.QuotingDashboard.Set_to_Monday')
                        : t('QuotingHub.QuotingDashboard.Set_to_Tomorrow')}
                    </span>
                    <a
                      onClick={() => selectNextDay(true)}
                      className="text-xs cursor-pointer underline decoration-1 ml-1 mr-1 text-primary700 font-semibold"
                    >
                      {t('Common.Yes')}
                    </a>
                    &nbsp;
                    {'/'}
                    <a
                      onClick={() => selectNextDay(false)}
                      className="text-xs cursor-pointer underline decoration-1 ml-1 text-primary700 font-semibold"
                    >
                      {t('Common.No')}
                    </a>
                    <TooltipCmp message={'Pickup is unlikely after 1pm.'}>
                      <InfoCircle className="w-3.5 h-3.5 text-textSecondary ml-1 cursor-pointer" />
                    </TooltipCmp>
                  </>
                )}
              </p>
            </div>
            <DateSelect
              inputName="pickupDate"
              className={`form_control ${
                !validForm.pickupDate.valid
                  ? 'border border-red-500 mb-1 border-solid'
                  : ''
              }`}
              placeholder={DATE_FORMAT}
              dateFormat="dd/MM/yyyy"
              minDate={moment().toDate()}
              selected={
                formData.pickupDate && moment(formData.pickupDate).isValid()
                  ? moment(formData.pickupDate)
                      .tz(appearance?.timezone ?? browserTimezone)
                      .toDate()
                  : null
              }
              value={
                formData?.pickupDate
                  ? getDateWithSuffixFormat(
                      formatDateValue(formData?.pickupDate)
                    )
                  : ''
              }
              errorText={''}
              onChangeFunc={handleDateChange}
              icon={<Calendar className="h-5 w-5" />}
              parentClassName="w-full one-month-datepicker"
            />
          </div>
        </div>
      </div>
      <div
        ref={sectionRef}
        className="rounded-xl border border-utilityGray200 bg-gray25 p-5"
      >
        <ShipperAddress
          formData={formData}
          shipperOptions={shipperOptions}
          validForm={validForm}
          setValidForm={setValidForm}
          handleSelectChange={handleSelectChange}
          selectFormData={selectFormData}
          handleActionType={handleActionType}
          saveShipperDetails={saveShipperDetails}
          isShipperBtnDisable={isShipperBtnDisable}
          handleAutocompleteChange={handleAutocompleteChange}
          setShipperAddress={setShipperAddress}
          handleInputChange={handleInputChange}
          shipperAddress={shipperAddress}
          isValidAddress={isValidAddress}
          isLoading={isLoading || isServiceLoading}
          isShipperLoading={isServiceLoading}
          status={googleMapStatus}
          serviceList={serviceList}
          serviceTypes={serviceTypes}
          getList={getList}
          isShipperActivityLoading={isShipperActivityLoading}
          setSearchShipper={setSearchShipper}
          setIsEditButtonDisabled={setIsEditButtonDisabled}
          isEditButtonDisabled={isEditButtonDisabled}
          googleKey={googleKey}
        />

        <div className="text-center my-4">
          <ButtonCmp
            className="btn_secondary_black !p-2"
            onClick={swapAddress}
            disabled={isSwapAddress}
          >
            <SwitchVertical01 className="text-text-grayLight900 w-4 h-4" />
          </ButtonCmp>
        </div>

        <ConsigneeAddress
          formData={formData}
          consigneeOptions={consigneeOptions}
          validForm={validForm}
          setValidForm={setValidForm}
          handleSelectChange={handleSelectChange}
          selectFormData={selectFormData}
          handleActionType={handleActionType}
          saveShipperDetails={saveShipperDetails}
          isConsigneeBtnDisable={isConsigneeBtnDisable}
          handleAutocompleteChange={handleAutocompleteChange}
          handleInputChange={handleInputChange}
          consigneeAddress={consigneeAddress}
          setConsigneeAddress={setConsigneeAddress}
          isLoading={isLoading || isServiceLoading}
          isShipperLoading={isServiceLoading}
          isValidAddress={isValidAddress}
          status={googleMapStatus}
          serviceList={serviceList}
          serviceTypes={serviceTypes}
          getList={getList}
          isConsigneeActivityLoading={isConsigneeActivityLoading}
          setSearchConsignee={setSearchConsignee}
          handleScroll={handleScroll}
          setIsEditButtonDisabled={setIsEditButtonDisabled}
          isEditButtonDisabled={isEditButtonDisabled}
        />
      </div>

      <AddressDetailsModal
        isOpen={
          action.mode === 'addressCreate' || action.mode === 'addressUpdate'
        }
        mode={action.mode}
        handleClose={handleDrawerClose}
        setAddressData={handleAddressSelection}
        addressType={action}
        addressData={addressData}
        status={googleMapStatus}
      />

      {action.mode === 'delete' && (
        <DeleteModal
          handleClose={handleModalClose}
          moduleTitle={`Remove ${
            action.consignee
              ? formData.consigneeCompanyName
              : formData.shipperCompanyName
          } From Wal HQ `}
          moduleName={action.consignee ? 'consignee' : 'shipper'}
        />
      )}

      {isAccessTypeModalOpen && (
        <CommonModal
          title={t('QuotingHub.QuotingDashboard.Limited_access_delivery')}
          modalClassName="flex flex-col"
          handleClose={() => {
            setLimitedAccessSearch('');
            let option = document.querySelectorAll<HTMLInputElement>(
              'input[type="checkbox"][name="limited_access_delivery"]'
            );

            if (option?.length) {
              option[0].click();
            }
            setServicesValidForm(initServiceValidForm);
            setIsSaveChangesDisabled(true);
            setLimitedAccessType('');
            setLimitedAccessOther('');
            setIsAccessTypeModalOpen(false);
          }}
          size={'max-w-[688px] h-[90vh]'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnDisabled={isSaveChangesDisabled}
          primaryBtnOnClick={() => {
            if (isAccessTypeFormValid()) {
              setIsAccessTypeModalOpen(false);
            }
          }}
          secondaryBtnOnClick={() => {
            let option = document.querySelectorAll<HTMLInputElement>(
              'input[type="checkbox"][name="limited_access_delivery"]'
            );

            if (option?.length) {
              option[0].click();
            }
            setServicesValidForm(initServiceValidForm);
            setIsSaveChangesDisabled(true);
            setLimitedAccessType('');
            setLimitedAccessOther('');
            setIsAccessTypeModalOpen(false);
          }}
        >
          <div className="p-5 flex-1 flex flex-col overflow-y-auto">
            <InputText
              inputName="searchCarrier"
              placeholder={t('Common.Search')}
              className="bg-white focus:bg-white pl-8 placeholder:text-gray500 shadow-sm font-normal search-input"
              icon={
                <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
              }
              value={limitedAccessSearch}
              isClearable
              onChangeFunc={(e) => setLimitedAccessSearch(e.target.value)}
              inputType="text"
              parentClassName="w-full mb-4"
            />

            {limitedAccessTypeList.length > 0 ? (
              <div className="rounded-lg border border-borderPrimary px-3 py-1 flex-1 overflow-y-auto custom-scrollbar-v2">
                {limitedAccessTypeList.map((val: any, i: any) => (
                  <div
                    className="flex sms:p-4 px-2 py-3 border-b border-utilityGray200 last:border-b-0"
                    key={`limited_${i}`}
                    onClick={() =>
                      handleChangeRadio({
                        target: {
                          name: 'limitedAccessType',
                          value: val.value,
                        },
                      })
                    }
                  >
                    <div className="flex items-center">
                      <div
                        className="flex items-center gap-2"
                        key={`service_${val.value}`}
                      >
                        <Radio
                          id={`service_${val.value}`}
                          onChangeFunc={handleChangeRadio}
                          inputName={'limitedAccessType'}
                          value={val.value}
                          checked={limitedAccessType === val.value}
                        />
                        <label
                          htmlFor={`service_${val.value}`}
                          className="text-sm text-textSecondary cursor-pointer font-medium"
                        >
                          {val.name}
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
                {limitedAccessType === 'other' && (
                  <div className="py-3 w-full">
                    <InputText
                      inputName="limitedAccessOther"
                      className={`form_control ${
                        !validServicesForm.limitedAccessOther
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      placeholder={t(
                        'QuotingHub.QuotingDashboard.Please_describe_the_access_type'
                      )}
                      label=""
                      value={limitedAccessOther}
                      errorText={
                        !validServicesForm.limitedAccessOther ? true : false
                      }
                      onChangeFunc={(e) => {
                        setLimitedAccessOther(e.target.value);
                        setServicesValidForm((old) => ({
                          ...old,
                          [e.target.name]: true,
                        }));

                        if (limitedAccessType === 'other') {
                          if (e.target.value.trim() !== '') {
                            setIsSaveChangesDisabled(false);
                          } else {
                            setIsSaveChangesDisabled(true);
                          }
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <NotFoundUI
                containerClassName="!my-4 "
                iconClassName="!hidden"
                iconSecondaryClassName="!flex"
                iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
                title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                desc={t('QuotingHub.QuotingDashboard.No_Services_Found_Desc')}
              />
            )}
          </div>
        </CommonModal>
      )}
    </>
  );
};

export default AddressDetailsForm;
